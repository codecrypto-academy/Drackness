/**
 * @file MetaMaskContext.tsx
 * @description Context Provider para gestionar la conexión con wallets de Anvil
 * 
 * Este contexto:
 * - Deriva 10 wallets desde el mnemonic de Anvil
 * - Gestiona la conexión/desconexión de wallets
 * - Proporciona funciones para firmar mensajes
 * - Mantiene el estado global de la wallet conectada
 * 
 * NOTA: NO usa MetaMask, sino wallets locales de Anvil
 */

"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { ethers } from 'ethers';

// ====================================
// CONFIGURACIÓN DE ANVIL
// ====================================

// URL del nodo RPC de Anvil (blockchain local)
const ANVIL_RPC_URL = process.env.NEXT_PUBLIC_RPC_URL || 'http://localhost:8545';

// Frase mnemónica para derivar wallets (solo para desarrollo)
const ANVIL_MNEMONIC = process.env.NEXT_PUBLIC_MNEMONIC || 'test test test test test test test test test test test junk';

// ====================================
// FUNCIONES AUXILIARES
// ====================================

/**
 * Deriva 10 wallets desde el mnemonic de Anvil
 * Cada wallet sigue el path estándar BIP-44: m/44'/60'/0'/0/{index}
 * 
 * @returns Array de 10 wallets con índice, dirección y clave privada
 */
const deriveAnvilWallets = () => {
  return Array.from({ length: 10 }, (_, i) => {
    // BIP-44 derivation path para Ethereum
    const path = `m/44'/60'/0'/0/${i}`;
    
    // Derivar wallet desde el mnemonic
    const wallet = ethers.HDNodeWallet.fromPhrase(ANVIL_MNEMONIC, undefined, path);
    
    return {
      index: i,
      address: wallet.address,
      privateKey: wallet.privateKey,
    };
  });
};

// ====================================
// TIPOS DE TYPESCRIPT
// ====================================

/**
 * Interface que define los valores disponibles en el contexto
 */
interface WalletContextValue {
  account: string | null;                      // Dirección de la wallet conectada
  walletIndex: number | null;                  // Índice de la wallet activa (0-9)
  availableWallets: {                          // Lista de todas las wallets disponibles
    index: number;
    address: string;
    privateKey: string;
  }[];
  connect: (index: number) => void;            // Conectar una wallet por índice
  disconnect: () => void;                      // Desconectar wallet actual
  switchWallet: (index: number) => void;       // Cambiar a otra wallet
  signMessage: (message: string | Uint8Array) => Promise<string>;  // Firmar mensaje
  getSigner: () => ethers.Signer | null;       // Obtener signer para transacciones
  provider: ethers.JsonRpcProvider | null;     // Provider RPC de Ethereum
}

// Crear el contexto (sin valor por defecto)
const WalletContext = createContext<WalletContextValue | undefined>(undefined);

// ====================================
// PROVIDER COMPONENT
// ====================================

/**
 * Componente que provee el contexto de wallets a toda la aplicación
 * Debe envolver los componentes que necesitan acceso a las wallets
 */
export function WalletProvider({ children }: { children: React.ReactNode }) {
  // ====================================
  // ESTADO DEL COMPONENTE
  // ====================================
  
  const [account, setAccount] = useState<string | null>(null);             // Wallet conectada
  const [walletIndex, setWalletIndex] = useState<number | null>(null);    // Índice activo
  const [provider, setProvider] = useState<ethers.JsonRpcProvider | null>(null);  // Provider
  const [signer, setSigner] = useState<ethers.Signer | null>(null);       // Signer para txs
  const [availableWallets] = useState(() => deriveAnvilWallets());        // Wallets disponibles (no cambian)

  // ====================================
  // EFECTOS
  // ====================================
  
  useEffect(() => {
    // Crear JsonRpcProvider para conectarse a Anvil al montar el componente
    const jsonRpcProvider = new ethers.JsonRpcProvider(ANVIL_RPC_URL);
    setProvider(jsonRpcProvider);
  }, []);

  // ====================================
  // FUNCIONES DEL CONTEXTO
  // ====================================
  
  /**
   * Conecta una wallet específica por su índice
   * @param index - Índice de la wallet (0-9)
   * @throws Error si el índice está fuera de rango o si el provider no está disponible
   */
  const connect = (index: number) => {
    // Validar que el índice esté en el rango correcto
    if (index < 0 || index >= availableWallets.length) {
      throw new Error('Wallet index fuera de rango');
    }

    const selectedWallet = availableWallets[index];
    
    // Asegurar que el provider esté disponible
    if (!provider) {
      throw new Error('Provider no está disponible');
    }

    // Crear un objeto Wallet con la clave privada y conectarlo al provider
    const wallet = new ethers.Wallet(selectedWallet.privateKey, provider);
    
    // Actualizar estado
    setSigner(wallet);
    setAccount(selectedWallet.address);
    setWalletIndex(index);
  };

  /**
   * Cambia a una wallet diferente (alias de connect)
   * @param index - Índice de la wallet destino (0-9)
   */
  const switchWallet = (index: number) => {
    connect(index);
  };

  /**
   * Desconecta la wallet actual
   * Limpia todo el estado relacionado con la conexión
   */
  const disconnect = () => {
    setSigner(null);
    setAccount(null);
    setWalletIndex(null);
  };

  /**
   * Firma un mensaje con la wallet conectada
   * @param message - Mensaje a firmar (string o bytes)
   * @returns Firma en formato hexadecimal
   * @throws Error si no hay wallet conectada
   */
  const signMessage = async (message: string | Uint8Array) => {
    if (!signer) {
      throw new Error('No hay wallet conectada');
    }
    return await signer.signMessage(message);
  };

  /**
   * Obtiene el signer actual (necesario para enviar transacciones)
   * @returns Signer de ethers.js o null si no hay wallet conectada
   */
  const getSigner = () => signer;

  // ====================================
  // VALOR DEL CONTEXTO
  // ====================================
  
  // Objeto con todos los valores y funciones del contexto
  const value: WalletContextValue = {
    account,
    walletIndex,
    availableWallets,
    connect,
    disconnect,
    switchWallet,
    signMessage,
    getSigner,
    provider,
  };

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

// ====================================
// CUSTOM HOOK
// ====================================

/**
 * Hook personalizado para acceder al contexto de wallets
 * @returns Objeto WalletContextValue con todas las funciones y estado
 * @throws Error si se usa fuera del WalletProvider
 * 
 * Ejemplo de uso:
 * const { account, connect, signMessage } = useWallet();
 */
export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) {
    throw new Error('useWallet debe usarse dentro de WalletProvider');
  }
  return ctx;
}
