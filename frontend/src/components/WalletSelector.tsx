'use client';

import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useWallet } from '@/contexts/MetaMaskContext';
import { ethers } from 'ethers';

const ANVIL_RPC_URL = process.env.NEXT_PUBLIC_RPC_URL || 'http://localhost:8545';

export default function WalletSelector() {
  const { account, walletIndex, availableWallets, connect, disconnect, switchWallet, provider } = useWallet();
  const [showDropdown, setShowDropdown] = useState(false);
  const [copied, setCopied] = useState(false);
  const [balance, setBalance] = useState<string>('0');

  // Obtener balance cuando cambia la cuenta
  useEffect(() => {
    const fetchBalance = async () => {
      if (account && provider) {
        try {
          const bal = await provider.getBalance(account);
          setBalance(ethers.formatEther(bal));
        } catch (error) {
          console.error('Error fetching balance:', error);
          toast.error('Error obteniendo balance', {
            duration: 3000,
          });
          setBalance('0');
        }
      } else {
        setBalance('0');
      }
    };

    fetchBalance();
    // Actualizar balance cada 5 segundos
    const interval = setInterval(fetchBalance, 5000);
    return () => clearInterval(interval);
  }, [account, provider]);

  const handleConnect = (index: number) => {
    connect(index);
    setShowDropdown(false);
  };

  const handleSwitch = (index: number) => {
    switchWallet(index);
    setShowDropdown(false);
  };

  const copyAddress = (address: string) => {
    try {
      // Método 1: Clipboard API (si está disponible y permitido)
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(address).then(() => {
          setCopied(true);
          toast.success('Dirección copiada', {
            icon: '📋',
            duration: 2000,
          });
          setTimeout(() => setCopied(false), 2000);
        }).catch(() => {
          // Si falla, usar método de fallback
          fallbackCopy(address);
        });
      } else {
        // Método 2: Fallback con textarea
        fallbackCopy(address);
      }
    } catch (err) {
      console.error('Error copying:', err);
      toast.error('Error al copiar dirección');
      // Último intento con fallback
      fallbackCopy(address);
    }
  };

  const fallbackCopy = (address: string) => {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = address;
      textarea.style.position = 'fixed';
      textarea.style.top = '0';
      textarea.style.left = '0';
      textarea.style.opacity = '0';
      textarea.style.pointerEvents = 'none';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const successful = document.execCommand('copy');
      document.body.removeChild(textarea);
      
      if (successful) {
        setCopied(true);
        toast.success('Dirección copiada', {
          icon: '📋',
          duration: 2000,
        });
        setTimeout(() => setCopied(false), 2000);
      } else {
        toast.error('Error al copiar dirección');
      }
    } catch (err) {
      console.error('Fallback copy failed:', err);
      toast.error('Error al copiar dirección');
    }
  };

  return (
    <div className="relative">
      {account ? (
        <div className="flex items-center gap-2">
          {/* Card de wallet conectada con info completa */}
          <div className="flex items-center gap-3 px-4 py-2 bg-gradient-to-r from-violet-900/30 to-indigo-900/30 border border-violet-500/30 rounded-lg">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <div className="text-left">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-xs font-semibold text-violet-300">Wallet {walletIndex}</span>
                <span className="text-xs text-green-400 font-mono">{parseFloat(balance).toFixed(4)} ETH</span>
              </div>
              <span className="text-xs font-mono text-violet-400/80">{account}</span>
            </div>
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="text-xs text-violet-300 hover:text-violet-200 transition-colors"
            >
              ▼
            </button>
          </div>

          {/* Botón copiar */}
          <button
            onClick={() => copyAddress(account)}
            className="px-2 py-2 bg-violet-600/20 hover:bg-violet-600/30 border border-violet-500/30 rounded-lg transition-all text-xs"
            title="Copiar dirección"
          >
            {copied ? '✓' : '📋'}
          </button>

          {/* Botón desconectar */}
          <button
            onClick={disconnect}
            className="px-2 py-2 bg-red-600/20 hover:bg-red-600/30 border border-red-500/30 rounded-lg transition-all text-xs"
            title="Desconectar"
          >
            ✕
          </button>
        </div>
      ) : (
        <button
          onClick={() => setShowDropdown(!showDropdown)}
          className="px-6 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-xl hover:from-violet-500 hover:to-indigo-500 transition-all transform hover:scale-105 shadow-lg font-medium"
        >
          🔗 Conectar Wallet
        </button>
      )}

      {/* Dropdown de wallets */}
      {showDropdown && (
        <>
          {/* Overlay para cerrar al hacer click afuera */}
          <div
            className="fixed inset-0 z-10"
            onClick={() => setShowDropdown(false)}
          />
          
          <div className="absolute top-full mt-2 right-0 w-96 bg-zinc-900 border border-white/10 rounded-xl shadow-2xl z-20 max-h-96 overflow-y-auto animate-slide-down">
            <div className="p-4 border-b border-white/10 bg-gradient-to-r from-violet-900/20 to-indigo-900/20">
              <h3 className="text-base font-bold text-white">Seleccionar Wallet</h3>
              <p className="text-xs text-zinc-400 mt-1">10 wallets derivadas de Anvil</p>
            </div>
            
            <div className="p-2 space-y-1">
              {availableWallets.map((wallet) => (
                <button
                  key={wallet.index}
                  onClick={() => account ? handleSwitch(wallet.index) : handleConnect(wallet.index)}
                  className={`w-full p-3 rounded-lg transition-all text-left ${
                    walletIndex === wallet.index 
                      ? 'bg-violet-600/30 border-2 border-violet-500/70 shadow-lg' 
                      : 'border-2 border-transparent hover:bg-white/5 hover:border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg ${
                      walletIndex === wallet.index 
                        ? 'bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-md' 
                        : 'bg-zinc-800 text-zinc-400'
                    }`}>
                      {wallet.index}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-semibold text-sm text-white">Wallet {wallet.index}</p>
                        {walletIndex === wallet.index && (
                          <span className="text-xs bg-green-500/20 text-green-400 px-2 py-0.5 rounded-full border border-green-500/30">
                            Activa
                          </span>
                        )}
                      </div>
                      <p className="font-mono text-xs text-zinc-400">{wallet.address}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <div className="p-4 border-t border-white/10 bg-zinc-950/50">
              <div className="flex items-center gap-2 text-xs text-zinc-500">
                <span>🔗</span>
                <span>{ANVIL_RPC_URL.replace('http://', '')}</span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
