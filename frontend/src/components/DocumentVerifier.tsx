'use client';

import React from 'react';
import { ethers } from 'ethers';
import { useContract } from '@/hooks/useContract';

export default function DocumentVerifier() {
  const { isDocumentStored, getDocumentInfo, verifyDocument } = useContract();
  const [file, setFile] = React.useState<File | null>(null);
  const [signerInput, setSignerInput] = React.useState<string>('');
  const [status, setStatus] = React.useState<string>('');
  const [loading, setLoading] = React.useState(false);
  const [info, setInfo] = React.useState<any>(null);
  const [isDragging, setIsDragging] = React.useState(false);

  const processFile = (selectedFile: File) => {
    setFile(selectedFile);
    setStatus('');
    setInfo(null);
  };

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

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const verify = async () => {
    if (!file) return;
    
    if (!signerInput) {
      setStatus('⚠️ Por favor ingresa la dirección del firmante para verificar');
      return;
    }
    
    try {
      setLoading(true);
      setStatus('🔍 Verificando documento en blockchain...');
      const buf = new Uint8Array(await file.arrayBuffer());
      const hash = ethers.keccak256(buf);
      const exists = await isDocumentStored(hash);
      
      if (!exists) {
        setStatus('❌ Documento no encontrado en blockchain');
        setInfo(null);
        return;
      }
      
      const docInfo = await getDocumentInfo(hash);
      const ok = await verifyDocument(hash, docInfo.signer, docInfo.signature);
      const signerMatch = docInfo.signer.toLowerCase() === signerInput.toLowerCase();
      
      setInfo({
        hash,
        signer: docInfo.signer,
        timestamp: new Date(Number(docInfo.timestamp) * 1000).toLocaleString(),
        signature: docInfo.signature,
        isValid: ok && signerMatch,
      });
      
      setStatus(ok && signerMatch ? '✅ DOCUMENTO VÁLIDO' : '❌ FIRMA INVÁLIDA');
    } catch (err: any) {
      setStatus('❌ Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Zona de drag & drop */}
      <div>
        <label className="block text-sm text-zinc-400 mb-2">Documento a Verificar</label>
        <div
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-lg p-6 transition-all duration-300 ${
            isDragging
              ? 'border-violet-500 bg-violet-500/10 scale-[1.02]'
              : 'border-white/20 hover:border-violet-500/50 hover:bg-violet-500/5'
          }`}
        >
          <input
            type="file"
            onChange={(e) => {
              const selectedFile = e.target.files?.[0];
              if (selectedFile) processFile(selectedFile);
            }}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          />
          
          <div className="text-center pointer-events-none">
            <div className={`text-5xl mb-3 transition-transform duration-300 ${isDragging ? 'scale-110' : ''}`}>
              {isDragging ? '🎯' : file ? '✓' : '📄'}
            </div>
            <p className="text-sm font-semibold text-zinc-300 mb-1">
              {isDragging ? '¡Suelta el archivo aquí!' : file ? file.name : 'Arrastra un archivo o haz click'}
            </p>
            <p className="text-xs text-zinc-500">
              {file ? 'Archivo cargado y listo para verificar' : 'Sube el documento que deseas verificar'}
            </p>
          </div>
        </div>
      </div>
      
      <div>
        <label className="block text-sm text-zinc-400 mb-2">
          Signer Address <span className="text-red-400">*</span>
          <span className="text-xs text-zinc-500 ml-2">(requerido)</span>
        </label>
        <input
          type="text"
          placeholder="0x... (dirección del firmante)"
          value={signerInput}
          onChange={(e) => setSignerInput(e.target.value)}
          className="w-full px-4 py-2 rounded-lg bg-zinc-800 border border-white/10 focus:border-violet-500 focus:outline-none animate-fade-in"
          required
        />
      </div>
      
      <button
        className="w-full px-6 py-3 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-all transform hover:scale-105"
        onClick={verify}
        disabled={!file || !signerInput || loading}
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin-slow"></span>
            Verificando...
          </span>
        ) : (
          'Verify Document'
        )}
      </button>
      
      {status && (
        <p className={`text-sm text-center p-3 rounded-lg animate-slide-down ${
          status.includes('✅') 
            ? 'bg-green-900/30 text-green-400 border border-green-500/50' 
            : status.includes('⚠️')
            ? 'bg-yellow-900/30 text-yellow-400 border border-yellow-500/50'
            : status.includes('🔍')
            ? 'bg-blue-900/30 text-blue-400 border border-blue-500/50'
            : 'bg-red-900/30 text-red-400 border border-red-500/50'
        }`}>
          {status}
        </p>
      )}
      
      {info && (
        <div className="space-y-3 animate-fade-in">
          <div className="p-4 bg-zinc-800/50 rounded-lg space-y-3 text-sm">
            <div>
              <span className="text-zinc-400 text-xs block mb-1">Hash del Documento:</span>
              <p className="font-mono text-xs break-all text-violet-400 bg-black/30 p-2 rounded">{info.hash}</p>
            </div>
            
            <div className="p-3 bg-green-900/20 border border-green-500/30 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-green-400">👤 FIRMANTE ORIGINAL:</span>
                <button
                  onClick={() => {
                    try {
                      if (navigator.clipboard && navigator.clipboard.writeText) {
                        navigator.clipboard.writeText(info.signer);
                      } else {
                        const textarea = document.createElement('textarea');
                        textarea.value = info.signer;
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
                  }}
                  className="text-xs px-2 py-1 bg-green-600/30 hover:bg-green-600/50 rounded transition-colors"
                  title="Copiar dirección"
                >
                  📋 Copiar
                </button>
              </div>
              <p className="font-mono text-xs break-all text-white bg-black/30 p-2 rounded">{info.signer}</p>
              <p className="text-xs text-zinc-400 mt-2 italic">Esta persona firmó el documento originalmente</p>
            </div>

            <div>
              <span className="text-zinc-400 text-xs block mb-1">📅 Fecha de Firma:</span>
              <p className="text-xs bg-black/30 p-2 rounded">{info.timestamp}</p>
            </div>
            
            <div>
              <span className="text-zinc-400 text-xs block mb-1">✍️ Firma Digital:</span>
              <p className="font-mono text-xs break-all bg-black/30 p-2 rounded">{info.signature.substring(0, 30)}...{info.signature.substring(info.signature.length - 30)}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
