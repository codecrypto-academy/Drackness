import React from 'react';
import { ethers } from 'ethers';

export default function FileUploader({ onHash }: { onHash: (hash: string, filename?: string) => void }) {
  const [fileName, setFileName] = React.useState<string>('');
  const [uploading, setUploading] = React.useState(false);
  const [isDragging, setIsDragging] = React.useState(false);

  const processFile = async (file: File) => {
    setUploading(true);
    setFileName(file.name);
    
    // Simular delay para mostrar animación
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const buf = new Uint8Array(await file.arrayBuffer());
    const hash = ethers.keccak256(buf);
    onHash(hash, file.name);
    setUploading(false);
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
