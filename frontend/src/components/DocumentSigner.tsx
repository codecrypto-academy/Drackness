'use client';

import React from 'react';
import { ethers } from 'ethers';
import { useWallet } from '@/contexts/MetaMaskContext';
import { useContract } from '@/hooks/useContract';
import { CONTRACT_ADDRESS } from '@/constants/contracts';

export default function DocumentSigner({ hash, filename }: { hash: string; filename?: string }) {
  const { account, signMessage } = useWallet();
  const { storeDocumentHash } = useContract();
  const [signature, setSignature] = React.useState<string>('');
  const [status, setStatus] = React.useState<string>('');
  const [loading, setLoading] = React.useState(false);
  const [showBlockchainAnimation, setShowBlockchainAnimation] = React.useState(false);
  const [txHash, setTxHash] = React.useState<string>('');

  const sign = async () => {
    if (!hash || !account) {
      setStatus('Conecta una wallet primero');
      return;
    }
    
    // Alert detallado mostrando qué se firmará
    const confirmMessage = `🔐 CONFIRMAR FIRMA DIGITAL
    
📄 Documento: ${filename || 'Sin nombre'}
🔑 Hash: ${hash.substring(0, 20)}...${hash.substring(hash.length - 10)}
👤 Firmante: ${account}
⏰ Timestamp: ${new Date().toLocaleString()}

¿Confirmas que deseas firmar este documento?

IMPORTANTE: Esta firma será tu certificado de autenticidad.`;
    
    if (!confirm(confirmMessage)) return;
    
    try {
      setLoading(true);
      const sig = await signMessage(ethers.getBytes(hash));
      setSignature(sig);
      
      // Alert de éxito con la firma generada
      alert(`✅ FIRMA GENERADA EXITOSAMENTE

📝 Firma: ${sig.substring(0, 30)}...${sig.substring(sig.length - 20)}
📊 Longitud: ${sig.length} caracteres

Ahora puedes almacenar este documento en la blockchain.`);
      
      setStatus('✅ Firma generada');
    } catch (err: any) {
      setStatus('❌ Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const store = async () => {
    if (!signature || !account) return;
    
    // Alert de confirmación antes de almacenar
    const confirmStore = `⛓️ CONFIRMAR ALMACENAMIENTO EN BLOCKCHAIN

📄 Documento: ${filename || 'Sin nombre'}
🔑 Hash: ${hash.substring(0, 20)}...
📝 Firma: ${signature.substring(0, 20)}...
👤 Firmante: ${account}
🏛️ Contrato: ${CONTRACT_ADDRESS}
💰 Costo: Gas fee requerido

¿Confirmas enviar esta transacción a la blockchain?

⚠️ NOTA: Una vez almacenado, será INMUTABLE y PERMANENTE.`;
    
    if (!confirm(confirmStore)) return;
    
    try {
      setLoading(true);
      setStatus('🚀 Enviando a la blockchain...');
      setShowBlockchainAnimation(true);
      
      const tx = await storeDocumentHash(hash, Math.floor(Date.now() / 1000), signature, account);
      setTxHash(tx.hash);
      
      // Esperar a que termine la animación
      setTimeout(() => {
        setShowBlockchainAnimation(false);
        setStatus('✅ Documento almacenado en blockchain');
        // No limpiar firma para poder ver el transaction hash
      }, 1500);
    } catch (err: any) {
      let errorMessage = '❌ Error al almacenar documento';
      
      try {
        const errorMsg = err?.message || '';
        const errorData = err?.data || err?.error?.data || '';
        const errorCode = err?.code || '';
        
        // Detectar errores específicos del contrato
        // DocumentAlreadyExists tiene selector 0xcd934580
        if (errorMsg.includes('DocumentAlreadyExists') || 
            String(errorData).includes('0xcd934580') ||
            errorMsg.includes('0xcd934580')) {
          errorMessage = '⚠️ DOCUMENTO DUPLICADO: Este documento ya fue almacenado previamente en la blockchain';
        } else if (errorMsg.includes('InvalidHash')) {
          errorMessage = '❌ Hash de documento inválido';
        } else if (errorMsg.includes('InvalidSigner')) {
          errorMessage = '❌ Dirección del firmante inválida';
        } else if (errorMsg.includes('user rejected') || errorMsg.includes('User denied') || errorCode === 'ACTION_REJECTED') {
          errorMessage = '❌ Transacción rechazada por el usuario';
        } else if (errorMsg.includes('insufficient funds')) {
          errorMessage = '❌ Saldo insuficiente para pagar el gas';
        } else if (errorMsg.includes('execution reverted')) {
          // Error genérico de ejecución - probablemente un custom error no identificado
          errorMessage = '⚠️ Transacción rechazada por el contrato. Posible documento duplicado o datos inválidos.';
        } else if (errorMsg) {
          // Limpiar el mensaje de error para hacerlo más legible
          const cleanMsg = errorMsg
            .replace(/execution reverted:?\s*/i, '')
            .replace(/\(action="[^"]+",?\s*data="[^"]*",?\s*reason=[^)]*\)/g, '')
            .replace(/\(.*?\)/g, '')
            .trim()
            .substring(0, 150);
          errorMessage = cleanMsg ? `❌ ${cleanMsg}` : '❌ Error al almacenar documento';
        }
      } catch (parseError) {
        console.error('Error parseando mensaje:', parseError);
      }
      
      setStatus(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const copyAddress = (addr: string) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(addr);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = addr;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
    } catch (err) {
      console.error('Error copying:', err);
    }
  };

  return (
    <div className="p-6 bg-zinc-900/50 rounded-xl border border-white/10 space-y-4">
      {/* Información del firmante */}
      {account && (
        <div className="p-4 bg-blue-900/20 border border-blue-500/30 rounded-lg space-y-2 animate-slide-in-left">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-blue-400">📝 FIRMANTE (Tu wallet Anvil):</span>
            <button
              onClick={() => copyAddress(account)}
              className="text-xs px-2 py-1 bg-blue-600/30 hover:bg-blue-600/50 rounded transition-colors hover:scale-110"
              title="Copiar dirección"
            >
              📋 Copiar
            </button>
          </div>
          <p className="font-mono text-xs break-all text-white bg-black/30 p-2 rounded">{account}</p>
          <p className="text-xs text-zinc-400 italic">Esta es la cuenta que firmará el documento</p>
        </div>
      )}

      {/* Información del destinatario (contrato) */}
      <div className="p-4 bg-green-900/20 border border-green-500/30 rounded-lg space-y-2 animate-slide-in-right">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-green-400">📄 CONTRATO DESTINATARIO:</span>
          <button
            onClick={() => copyAddress(CONTRACT_ADDRESS)}
            className="text-xs px-2 py-1 bg-green-600/30 hover:bg-green-600/50 rounded transition-colors hover:scale-110"
            title="Copiar dirección del contrato"
          >
            📋 Copiar
          </button>
        </div>
        <p className="font-mono text-xs break-all text-white bg-black/30 p-2 rounded">{CONTRACT_ADDRESS}</p>
        <p className="text-xs text-zinc-400 italic">Los documentos se almacenan en este contrato inteligente</p>
      </div>

      {/* Flujo visual */}
      {account && (
        <div className="flex items-center justify-center gap-2 py-2 animate-fade-in">
          <div className="text-center">
            <div className="text-xs text-blue-400 font-semibold mb-1">Firmante</div>
            <div className="text-xs font-mono bg-blue-900/30 px-2 py-1 rounded">{account.substring(0, 6)}...{account.substring(38)}</div>
          </div>
          <div className="text-2xl text-violet-400 animate-bounce-slow">→</div>
          <div className="text-center">
            <div className="text-xs text-green-400 font-semibold mb-1">Contrato</div>
            <div className="text-xs font-mono bg-green-900/30 px-2 py-1 rounded">{CONTRACT_ADDRESS.substring(0, 6)}...{CONTRACT_ADDRESS.substring(38)}</div>
          </div>
        </div>
      )}

      {/* Estado visual del documento */}
      {hash && !signature && (
        <div className="flex items-center justify-center gap-4 p-6 bg-zinc-800/30 rounded-lg border-2 border-dashed border-zinc-700 animate-fade-in">
          <div className="text-6xl animate-float">📄</div>
          <div className="text-center">
            <p className="text-sm text-zinc-400 font-semibold">Documento sin firmar</p>
            <p className="text-xs text-zinc-500 mt-1">Esperando firma digital...</p>
          </div>
        </div>
      )}

      <button
        className={`w-full px-6 py-3 rounded-lg font-medium transition-all transform hover:scale-105 ${
          loading && !signature ? 'bg-violet-600 animate-pulse-slow' : 'bg-violet-600 hover:bg-violet-500'
        } disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100`}
        disabled={!hash || !account || loading}
        onClick={sign}
      >
        {loading && !signature ? (
          <span className="flex items-center justify-center gap-2">
            <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin-slow"></span>
            Processing...
          </span>
        ) : (
          '① Sign Document'
        )}
      </button>
      
      {signature && (
        <>
          {/* Documento firmado con animación de sello */}
          <div className="flex items-center justify-center gap-4 p-6 bg-green-900/20 rounded-lg border-2 border-green-500/50 animate-glow">
            <div className="text-6xl animate-stamp">📄</div>
            <div className="relative">
              <div className="text-5xl absolute -top-2 -right-2 animate-stamp" style={{ animationDelay: '0.2s' }}>✅</div>
            </div>
            <div className="text-center">
              <p className="text-sm text-green-400 font-semibold">¡Documento Firmado!</p>
              <p className="text-xs text-zinc-400 mt-1">Listo para almacenar en blockchain</p>
            </div>
          </div>

          <div className="p-3 bg-zinc-800/50 rounded-lg animate-slide-down">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-green-400 text-xl animate-bounce-slow">✓</span>
              <p className="text-xs text-zinc-400">Signature:</p>
            </div>
            <p className="text-xs font-mono break-all text-green-400">{signature}</p>
          </div>

          {/* Animación de viaje a blockchain */}
          {showBlockchainAnimation && (
            <div className="relative h-32 flex items-center justify-between overflow-hidden">
              <div className="text-6xl animate-fly-to-blockchain">📄</div>
              <div className="text-6xl opacity-50">⛓️</div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-violet-400 font-semibold animate-pulse-slow">→ → →</div>
              </div>
            </div>
          )}

          <button
            className={`w-full px-6 py-3 rounded-lg font-medium transition-all transform hover:scale-105 animate-fade-in ${
              loading && signature ? 'bg-green-600 animate-pulse-slow' : 'bg-green-600 hover:bg-green-500'
            } disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100`}
            disabled={!signature || !account || loading}
            onClick={store}
          >
            {loading && signature ? (
              <span className="flex items-center justify-center gap-2">
                <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin-slow"></span>
                Storing...
              </span>
            ) : (
              '② Store on Blockchain'
            )}
          </button>
        </>
      )}
      
      {status && (
        <div className={`text-sm text-center p-3 rounded-lg animate-slide-down ${
          status.includes('✅') 
            ? 'bg-green-900/30 text-green-400 border border-green-900/50' 
            : status.includes('⚠️')
            ? 'bg-yellow-900/30 text-yellow-400 border border-yellow-900/50'
            : 'bg-red-900/30 text-red-400 border border-red-900/50'
        }`}>
          {status}
        </div>
      )}

      {/* Mostrar Transaction Hash después de almacenar */}
      {txHash && (
        <div className="p-4 bg-blue-900/20 border border-blue-500/30 rounded-lg animate-slide-down">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-blue-400">🔗 Transaction Hash:</span>
            <button
              onClick={() => copyAddress(txHash)}
              className="text-xs px-3 py-1 bg-blue-600/30 hover:bg-blue-600/50 rounded transition-colors"
              title="Copiar transaction hash"
            >
              📋 Copiar
            </button>
          </div>
          <p className="font-mono text-xs break-all text-white bg-black/30 p-2 rounded">{txHash}</p>
          <p className="text-xs text-zinc-400 italic mt-2">
            ✅ Documento almacenado permanentemente en la blockchain
          </p>
        </div>
      )}
    </div>
  );
}
