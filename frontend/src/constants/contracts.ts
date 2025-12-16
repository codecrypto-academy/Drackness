/**
 * @file contracts.ts
 * @description Configuración del contrato DocumentRegistry con soporte IPFS
 * @author Fernando Lara
 */

import DocumentRegistryABI from './DocumentRegistry.abi.json';

// Dirección del contrato desplegado en Anvil (actualizada con IPFS support)
export const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || '0x0B306BF915C4d645ff596e518fAf3F9669b97016';

// ABI del contrato (importado desde el archivo JSON)
export const CONTRACT_ABI = DocumentRegistryABI;
