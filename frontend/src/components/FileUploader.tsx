'use client';

import React from 'react';
import { ethers } from 'ethers';
import toast from 'react-hot-toast';
import { uploadToIPFS, checkIPFSConnection } from '@/utils/ipfs';

export default function FileUploader({ 
  onHash, 
  onIPFSUpload 
}: { 
  onHash: (hash: string, filename?: string) => void;
  onIPFSUpload?: (cid: string, filename: string) => void;
}) {
  const [fileName, setFileName] = React.useState<string>('');
  const [uploading, setUploading] = React.useState(false);
  const [isDragging, setIsDragging] = React.useState(false);
  const [ipfsAvailable, setIpfsAvailable] = React.useState<boolean | null>(null);

  // Verificar conexión IPFS al montar
  React.useEffect(() => {
    checkIPFSConnection().then(setIpfsAvailable);
  }, []);

  const processFile = async (file: File) => {
    setUploading(true);
    setFileName(file.name);
    
    try {
      // 1. Calcular hash del archivo
      const buf = new Uint8Array(await file.arrayBuffer());
      const hash = ethers.keccak256(buf);
      
      // 2. Subir a IPFS si está disponible
      let ipfsCID = '';
      if (ipfsAvailable && onIPFSUpload) {
        toast.loading('Subiendo a IPFS...', { id: 'ipfs-upload' });
        try {
          ipfsCID = await uploadToIPFS(file);
          onIPFSUpload(ipfsCID, file.name);
          toast.success('Archivo subido a IPFS', { 
            id: 'ipfs-upload',
            icon: '📦',
            duration: 3000 
          });
        } catch (ipfsError) {
          toast.error('Error al subir a IPFS', { 
            id: 'ipfs-upload',
            duration: 4000 
          });
          console.warn('⚠️ No se pudo subir a IPFS, continuando sin IPFS:', ipfsError);
        }
      }
      
      // 3. Notificar hash calculado
      onHash(hash, file.name);
      
    } catch (error) {
      console.error('Error procesando archivo:', error);
      toast.error('Error al procesar el archivo', {
        duration: 4000,
      });
    } finally {
      setUploading(false);
    }
  };

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await processFile(file);
  };

  // Handlers para drag & drop
  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      await processFile(files[0]);
    }
  };

  return (
    <div className="space-y-4">
      {/* Indicador de estado IPFS */}
      {ipfsAvailable !== null && (
        <div className={`flex items-center gap-2 text-xs px-3 py-1.5 rounded-full w-fit ${
          ipfsAvailable 
            ? 'bg-green-500/10 text-green-400' 
            : 'bg-yellow-500/10 text-yellow-400'
        }`}>
          <div className={`w-2 h-2 rounded-full ${
            ipfsAvailable ? 'bg-green-400' : 'bg-yellow-400'
          }`} />
          {ipfsAvailable ? 'IPFS Conectado' : 'IPFS No Disponible (solo hash)'}
        </div>
      )}

      {/* Zona de drag & drop */}
      <div
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-lg p-8 transition-all duration-300 ${
          isDragging
            ? 'border-violet-500 bg-violet-500/10 scale-[1.02]'
            : 'border-white/20 hover:border-violet-500/50 hover:bg-violet-500/5'
        }`}
      >
        <input
          type="file"
          onChange={onFile}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          disabled={uploading}
        />
        
        <div className="text-center pointer-events-none">
          <div className={`text-6xl mb-4 transition-transform duration-300 ${isDragging ? 'scale-110' : ''}`}>
            {isDragging ? '🎯' : '📁'}
          </div>
          <p className="text-sm font-semibold text-zinc-300 mb-1">
            {isDragging ? '¡Suelta el archivo aquí!' : 'Arrastra un archivo o haz click'}
          </p>
          <p className="text-xs text-zinc-500">
            PDF, imágenes, documentos, etc.
          </p>
        </div>
      </div>
      
      {uploading && (
        <div className="flex items-center gap-3 p-4 bg-violet-900/20 border border-violet-500/30 rounded-lg animate-slide-down">
          <div className="text-4xl animate-float">📄</div>
          <div className="flex-1">
            <p className="text-sm text-violet-400 font-semibold">Procesando documento...</p>
            <p className="text-xs text-zinc-400">{fileName}</p>
          </div>
          <div className="w-6 h-6 border-2 border-violet-500 border-t-transparent rounded-full animate-spin-slow"></div>
        </div>
      )}
      
      {fileName && !uploading && (
        <div className="flex items-center gap-3 p-4 bg-green-900/20 border border-green-500/30 rounded-lg animate-stamp">
          <div className="text-4xl">📄</div>
          <div className="flex-1">
            <p className="text-sm text-green-400 font-semibold">✓ Documento cargado</p>
            <p className="text-xs text-zinc-400">{fileName}</p>
          </div>
        </div>
      )}
    </div>
  );
}
