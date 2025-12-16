import { ethers } from 'ethers';
import { useWallet } from '@/contexts/MetaMaskContext';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '@/constants/contracts';

export function useContract() {
  const { provider, getSigner } = useWallet();

  const getReadContract = () => new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider!);
  const getWriteContract = async () => {
    const signer = getSigner();
    if (!signer) throw new Error('No signer');
    return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
  };

  const storeDocumentHash = async (
    hash: string, 
    timestamp: number, 
    signature: string, 
    signerAddr: string,
    ipfsCID: string = '',
    fileName: string = ''
  ) => {
    const c = await getWriteContract();
    const tx = await c.storeDocumentHash(hash, timestamp, signature, signerAddr, ipfsCID, fileName);
    await tx.wait(); // Esperar confirmación
    return tx; // Retornar transacción con el hash
  };

  const isDocumentStored = async (hash: string) => {
    const c = getReadContract();
    return await c.isDocumentStored(hash);
  };

  const getDocumentInfo = async (hash: string) => {
    const c = getReadContract();
    return await c.getDocumentInfo(hash);
  };

  const verifyDocument = async (hash: string, signer: string, signature: string) => {
    const c = getReadContract();
    return await c.verifyDocument(hash, signer, signature);
  };

  const getDocumentCount = async () => {
    const c = getReadContract();
    return await c.getDocumentCount();
  };

  const getDocumentHashByIndex = async (index: number) => {
    const c = getReadContract();
    return await c.getDocumentHashByIndex(index);
  };

  const getDocumentSignature = async (hash: string) => {
    const c = getReadContract();
    return await c.getDocumentSignature(hash);
  };

  return {
    getReadContract,
    getWriteContract,
    storeDocumentHash,
    isDocumentStored,
    getDocumentInfo,
    verifyDocument,
    getDocumentCount,
    getDocumentHashByIndex,
    getDocumentSignature,
  };
}
