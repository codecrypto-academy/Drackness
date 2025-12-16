'use client';

import { useState } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import FileUploader from '@/components/FileUploader';
import DocumentSigner from '@/components/DocumentSigner';
import DocumentVerifier from '@/components/DocumentVerifier';
import DocumentHistory from '@/components/DocumentHistory';
import WalletSelector from '@/components/WalletSelector';

export default function Home() {
  const { theme, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<'upload' | 'verify' | 'history'>('upload');
  const [hash, setHash] = useState<string>('');
  const [filename, setFilename] = useState<string>('');
  const [ipfsCID, setIpfsCID] = useState<string>('');
  const [expandedItems, setExpandedItems] = useState<Set<number>>(new Set());

  const scrollToTopAndCollapse = () => {
    // Cerrar todos los registros
    setExpandedItems(new Set());
    // Scroll al inicio
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleHash = (newHash: string, name?: string) => {
    setHash(newHash);
    setFilename(name || '');
  };

  const handleIPFSUpload = (cid: string, name: string) => {
    setIpfsCID(cid);
    console.log(`✅ Archivo subido a IPFS: ${cid} (${name})`);
  };

  return (
    <main className="min-h-screen text-zinc-100">
      {/* Header */}
      <div className="border-b border-white/10 dark:bg-zinc-900/60 light:bg-white/80 backdrop-blur-md sticky top-0 z-50 transition-colors duration-300">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-3 sm:py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="w-full sm:w-auto">
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold heading-gradient">
              📄 Document Registry
            </h1>
            <p className="text-xs text-zinc-400 dark:text-zinc-400 light:text-zinc-600 mt-1">Autenticación de Documentos en Blockchain</p>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-between sm:justify-end">
            {/* WalletSelector */}
            <WalletSelector />
            
            {/* Toggle de tema */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-zinc-800/50 dark:bg-zinc-800/50 light:bg-zinc-200 hover:bg-zinc-700/50 dark:hover:bg-zinc-700/50 light:hover:bg-zinc-300 transition-all duration-300 border border-white/10 dark:border-white/10 light:border-zinc-300"
              title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            >
              <div className="w-6 h-6 flex items-center justify-center text-xl transition-transform duration-300 hover:scale-110">
                {theme === 'dark' ? '☀️' : '🌙'}
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 mt-10 mb-6">
        <div className="card p-6">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
            <div className="flex-1">
              <h2 className="text-xl font-semibold mb-2 heading-gradient">Firma, Verifica y Registra</h2>
              <p className="text-sm text-zinc-300">Una interfaz moderna con animaciones que hacen visible cada paso: firma digital, viaje hacia la blockchain y trazabilidad completa.</p>
            </div>
            <div className="hidden md:block text-6xl animate-float">⛓️</div>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div className="max-w-6xl mx-auto px-3 sm:px-6">
        <div className="flex gap-2 border-b border-white/10 overflow-x-auto scrollbar-hide">
          {[
            { id: 'upload', label: '📤 Upload & Sign' },
            { id: 'verify', label: '✓ Verify' },
            { id: 'history', label: '📚 History' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as 'upload' | 'verify' | 'history')}
              className={`px-4 sm:px-6 py-2 sm:py-3 text-sm font-medium transition-all border-b-2 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-violet-500 text-violet-400'
                  : 'border-transparent text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="mt-6 sm:mt-8 pb-20 sm:pb-24">
          {activeTab === 'upload' && (
            <div className="max-w-2xl mx-auto space-y-4 sm:space-y-6 page-transition-enter">
              <div className="card p-4 sm:p-6">
                <h2 className="text-lg sm:text-xl font-semibold mb-4 heading-gradient">Upload & Sign Document</h2>
                <FileUploader 
                  onHash={handleHash} 
                  onIPFSUpload={handleIPFSUpload}
                />
                {hash && (
                  <div className="mt-4 p-3 bg-zinc-800/50 rounded-lg space-y-2">
                    <div>
                      <p className="text-xs text-zinc-400 mb-1">Document Hash:</p>
                      <p className="text-sm font-mono break-all text-violet-400">{hash}</p>
                    </div>
                    {ipfsCID && (
                      <div>
                        <p className="text-xs text-zinc-400 mb-1">IPFS CID:</p>
                        <p className="text-sm font-mono break-all text-cyan-400">{ipfsCID}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
              {hash && <DocumentSigner hash={hash} filename={filename} ipfsCID={ipfsCID} />}
            </div>
          )}

          {activeTab === 'verify' && (
            <div className="max-w-2xl mx-auto page-transition-enter">
              <div className="card p-4 sm:p-6">
                <h2 className="text-lg sm:text-xl font-semibold mb-4 heading-gradient">Verify Document</h2>
                <DocumentVerifier />
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="page-transition-enter">
              <div className="card p-4 sm:p-6">
                <h2 className="text-lg sm:text-xl font-semibold mb-4 heading-gradient">Document History</h2>
                <DocumentHistory expandedItems={expandedItems} setExpandedItems={setExpandedItems} />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Botón flotante global - visible en toda la página */}
      <button
        onClick={scrollToTopAndCollapse}
        aria-label="Volver al inicio y cerrar registros"
        className="fab animate-float"
      >
        {/* Icono flecha arriba SVG */}
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 19V5" strokeLinecap="round"/>
          <path d="M6 11l6-6 6 6" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
      <div className="fab-tooltip">Arriba y cerrar todos</div>
    </main>
  );
}
