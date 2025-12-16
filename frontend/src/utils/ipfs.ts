/**
 * @file ipfs.ts
 * @description Utilidades para interactuar con IPFS local (Kubo daemon)
 * @author Fernando Lara
 * 
 * IMPORTANTE: Este módulo solo funciona en el cliente (navegador)
 * Next.js intentará importar ipfs-http-client en el servidor y fallará
 */

// Importación dinámica solo en cliente
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let ipfsClientModule: any = null;

async function getIPFSClientModule() {
  if (typeof window === 'undefined') {
    throw new Error('IPFS solo está disponible en el navegador');
  }
  if (!ipfsClientModule) {
    ipfsClientModule = await import('ipfs-http-client');
  }
  return ipfsClientModule;
}

// Configuración del cliente IPFS
const IPFS_API_URL = process.env.NEXT_PUBLIC_IPFS_API_URL || 'http://192.168.50.214:5001';
const IPFS_GATEWAY_URL = process.env.NEXT_PUBLIC_IPFS_GATEWAY_URL || 'http://192.168.50.214:8080';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let ipfsClient: any = null;

/**
 * Obtiene o crea el cliente IPFS
 * @returns Cliente IPFS configurado
 */
export async function getIPFSClient() {
  if (typeof window === 'undefined') {
    throw new Error('IPFS solo está disponible en el navegador');
  }
  
  if (!ipfsClient) {
    const { create } = await getIPFSClientModule();
    ipfsClient = create({
      url: IPFS_API_URL,
    });
  }
  return ipfsClient;
}

/**
 * Sube un archivo a IPFS local
 * @param file - Archivo a subir
 * @returns CID (Content Identifier) del archivo en IPFS
 * @throws Error si falla la subida
 */
export async function uploadToIPFS(file: File): Promise<string> {
  try {
    const client = await getIPFSClient();
    
    // Convertir el archivo a buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = new Uint8Array(arrayBuffer);

    // Subir a IPFS
    const result = await client.add({
      path: file.name,
      content: buffer,
    }, {
      progress: (prog: number) => console.log(`Progreso IPFS: ${prog} bytes`),
      pin: true, // Pin el archivo para que no sea eliminado por garbage collection
    });

    console.log(`✅ Archivo subido a IPFS: ${result.cid.toString()}`);
    return result.cid.toString();
  } catch (error) {
    console.error('❌ Error subiendo archivo a IPFS:', error);
    throw new Error(`Error subiendo a IPFS: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Descarga un archivo desde IPFS usando su CID
 * @param cid - Content Identifier del archivo
 * @returns Contenido del archivo como Uint8Array
 * @throws Error si falla la descarga
 */
export async function downloadFromIPFS(cid: string): Promise<Uint8Array> {
  try {
    const client = await getIPFSClient();
    
    // Obtener el archivo de IPFS
    const chunks: Uint8Array[] = [];
    for await (const chunk of client.cat(cid)) {
      chunks.push(chunk);
    }

    // Combinar todos los chunks
    const totalLength = chunks.reduce((acc, chunk) => acc + chunk.length, 0);
    const result = new Uint8Array(totalLength);
    let offset = 0;
    for (const chunk of chunks) {
      result.set(chunk, offset);
      offset += chunk.length;
    }

    console.log(`✅ Archivo descargado de IPFS (${result.length} bytes)`);
    return result;
  } catch (error) {
    console.error('❌ Error descargando archivo de IPFS:', error);
    throw new Error(`Error descargando de IPFS: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Obtiene la URL del gateway IPFS para un CID dado
 * @param cid - Content Identifier
 * @returns URL completa del gateway
 */
export function getIPFSGatewayURL(cid: string): string {
  return `${IPFS_GATEWAY_URL}/ipfs/${cid}`;
}

/**
 * Verifica si el daemon IPFS está corriendo
 * @returns true si está disponible, false si no
 */
export async function checkIPFSConnection(): Promise<boolean> {
  if (typeof window === 'undefined') {
    return false;
  }
  
  try {
    // Primero verificar con fetch si el daemon responde
    const response = await fetch(`${IPFS_API_URL}/api/v0/version`, {
      method: 'POST',
      mode: 'cors',
    });
    
    if (!response.ok) {
      console.warn('⚠️ IPFS daemon respondió con error:', response.status);
      return false;
    }
    
    const data = await response.json();
    console.log(`✅ IPFS conectado - Versión: ${data.Version}`);
    return true;
  } catch {
    console.warn('⚠️ IPFS no disponible - funcionará solo con hash (sin almacenamiento de archivos)');
    return false;
  }
}

/**
 * Obtiene información sobre un archivo en IPFS
 * @param cid - Content Identifier
 * @returns Información del archivo (tamaño, etc.)
 */
export async function getIPFSFileInfo(cid: string) {
  try {
    const client = await getIPFSClient();
    const stats = await client.files.stat(`/ipfs/${cid}`);
    return {
      cid,
      size: stats.cumulativeSize,
      type: stats.type,
    };
  } catch (error) {
    console.error('❌ Error obteniendo info de IPFS:', error);
    throw error;
  }
}

/**
 * Descarga un archivo de IPFS y crea un Blob
 * Útil para previsualizar o descargar archivos
 * @param cid - Content Identifier
 * @param mimeType - Tipo MIME del archivo (opcional)
 * @returns Blob con el contenido del archivo
 */
export async function downloadIPFSAsBlob(cid: string, mimeType?: string): Promise<Blob> {
  const content = await downloadFromIPFS(cid);
  // @ts-expect-error - Blob acepta Uint8Array en runtime, TypeScript tiene problemas con ArrayBufferLike
  return new Blob([content], { type: mimeType || 'application/octet-stream' });
}

/**
 * Descarga un archivo de IPFS y lo guarda localmente
 * @param cid - Content Identifier
 * @param fileName - Nombre para el archivo descargado
 */
export async function downloadAndSaveIPFSFile(cid: string, fileName: string): Promise<void> {
  try {
    const blob = await downloadIPFSAsBlob(cid);
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    console.log(`✅ Archivo descargado: ${fileName}`);
  } catch (error) {
    console.error('❌ Error descargando archivo:', error);
    throw error;
  }
}
