'use client';

import React from 'react';
import toast from 'react-hot-toast';
import { useContract } from '@/hooks/useContract';
import { CONTRACT_ADDRESS } from '@/constants/contracts';
import { getIPFSGatewayURL, downloadAndSaveIPFSFile } from '@/utils/ipfs';

export default function DocumentHistory({ 
  expandedItems, 
  setExpandedItems 
}: { 
  expandedItems: Set<number>; 
  setExpandedItems: React.Dispatch<React.SetStateAction<Set<number>>>;
}) {
  const { getDocumentCount, getDocumentHashByIndex, getDocumentInfo } = useContract();
  const [items, setItems] = React.useState<{ 
    hash: string; 
    signer: string; 
    timestamp: number; 
    signature: string;
    ipfsCID: string;
    fileName: string;
  }[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [downloadingCID, setDownloadingCID] = React.useState<string>('');
  
  // Estados para filtros
  const [filterSigner, setFilterSigner] = React.useState<string>('');
  const [filterDateFrom, setFilterDateFrom] = React.useState<string>('');
  const [filterDateTo, setFilterDateTo] = React.useState<string>('');
  const [sortBy, setSortBy] = React.useState<'newest' | 'oldest'>('newest');

  const toggleExpand = (index: number) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedItems(newExpanded);
  };

  const handleDownloadIPFS = async (cid: string, fileName: string) => {
    try {
      setDownloadingCID(cid);
      toast.loading('Descargando desde IPFS...', { id: cid });
      await downloadAndSaveIPFSFile(cid, fileName);
      toast.success('Archivo descargado', { id: cid, icon: '📥' });
    } catch (error) {
      toast.error(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`, { 
        id: cid,
        duration: 5000 
      });
    } finally {
      setDownloadingCID('');
    }
  };

  React.useEffect(() => {
    let isMounted = true;
    
    async function load() {
      try {
        setLoading(true);
        const count = await getDocumentCount();
        const arr: { 
          hash: string; 
          signer: string; 
          timestamp: number; 
          signature: string;
          ipfsCID: string;
          fileName: string;
        }[] = [];
        for (let i = 0; i < Number(count); i++) {
          const h = await getDocumentHashByIndex(i);
          const info = await getDocumentInfo(h);
          arr.push({ 
            hash: h, 
            signer: info.signer, 
            timestamp: Number(info.timestamp), 
            signature: info.signature,
            ipfsCID: info.ipfsCID || '',
            fileName: info.fileName || ''
          });
        }
        if (isMounted) {
          setItems(arr);
        }
      } catch (err) {
        console.error(err);
        if (isMounted) {
          toast.error('Error cargando historial de documentos', {
            duration: 4000,
          });
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  // Función para exportar a CSV
  const exportToCSV = () => {
    if (filteredItems.length === 0) {
      alert('No hay datos para exportar');
      return;
    }

    const headers = ['#', 'Hash', 'Firmante', 'Fecha', 'Hora', 'Timestamp', 'Firma', 'IPFS CID'];
    const rows = filteredItems.map((item, idx) => {
      const date = new Date(item.timestamp * 1000);
      return [
        idx + 1,
        item.hash,
        item.signer,
        date.toLocaleDateString('es-ES'),
        date.toLocaleTimeString('es-ES'),
        item.timestamp,
        item.signature,
        item.ipfsCID || 'N/A'
      ];
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `documentos_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filtrar y ordenar items
  const filteredItems = React.useMemo(() => {
    let filtered = [...items];

    // Filtrar por firmante
    if (filterSigner.trim()) {
      filtered = filtered.filter(item => 
        item.signer.toLowerCase().includes(filterSigner.toLowerCase())
      );
    }

    // Filtrar por fecha desde
    if (filterDateFrom) {
      const fromTimestamp = new Date(filterDateFrom).getTime() / 1000;
      filtered = filtered.filter(item => item.timestamp >= fromTimestamp);
    }

    // Filtrar por fecha hasta
    if (filterDateTo) {
      const toTimestamp = new Date(filterDateTo + 'T23:59:59').getTime() / 1000;
      filtered = filtered.filter(item => item.timestamp <= toTimestamp);
    }

    // Ordenar
    filtered.sort((a, b) => {
      if (sortBy === 'newest') {
        return b.timestamp - a.timestamp;
      } else {
        return a.timestamp - b.timestamp;
      }
    });

    return filtered;
  }, [items, filterSigner, filterDateFrom, filterDateTo, sortBy]);

  // Limpiar filtros
  const clearFilters = () => {
    setFilterSigner('');
    setFilterDateFrom('');
    setFilterDateTo('');
    setSortBy('newest');
  };

  const hasActiveFilters = filterSigner || filterDateFrom || filterDateTo || sortBy !== 'newest';

  if (loading) {
    return (
      <div className="text-zinc-400 text-center py-8">
        <div className="inline-block w-8 h-8 border-4 border-violet-600 border-t-transparent rounded-full animate-spin-slow mb-2"></div>
        <p>Cargando...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 relative">
      {/* Barra de filtros */}
      <div className="bg-zinc-800/50 rounded-lg border border-white/10 p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-violet-400 flex items-center gap-2">
            🔍 Filtros de Búsqueda
          </h3>
          <div className="flex gap-2">
            <button
              onClick={exportToCSV}
              className="text-xs px-3 py-1.5 bg-green-600/20 hover:bg-green-600/30 border border-green-500/30 rounded-lg transition-all flex items-center gap-2"
              title="Exportar a CSV"
            >
              📊 Exportar CSV
            </button>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="text-xs px-3 py-1.5 bg-red-600/20 hover:bg-red-600/30 border border-red-500/30 rounded-lg transition-all"
                title="Limpiar filtros"
              >
                ✕ Limpiar
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {/* Filtro por firmante */}
          <div>
            <label className="text-xs text-zinc-400 block mb-1">👤 Firmante</label>
            <input
              type="text"
              placeholder="0x... o parcial"
              value={filterSigner}
              onChange={(e) => setFilterSigner(e.target.value)}
              className="w-full px-3 py-2 bg-black/30 border border-white/10 rounded-lg text-sm focus:border-violet-500 focus:outline-none transition-colors"
            />
          </div>

          {/* Filtro fecha desde */}
          <div>
            <label className="text-xs text-zinc-400 block mb-1">📅 Desde</label>
            <input
              type="date"
              value={filterDateFrom}
              onChange={(e) => setFilterDateFrom(e.target.value)}
              className="w-full px-3 py-2 bg-black/30 border border-white/10 rounded-lg text-sm focus:border-violet-500 focus:outline-none transition-colors"
            />
          </div>

          {/* Filtro fecha hasta */}
          <div>
            <label className="text-xs text-zinc-400 block mb-1">📅 Hasta</label>
            <input
              type="date"
              value={filterDateTo}
              onChange={(e) => setFilterDateTo(e.target.value)}
              className="w-full px-3 py-2 bg-black/30 border border-white/10 rounded-lg text-sm focus:border-violet-500 focus:outline-none transition-colors"
            />
          </div>

          {/* Ordenar por */}
          <div>
            <label className="text-xs text-zinc-400 block mb-1">⏱️ Ordenar</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest')}
              className="w-full px-3 py-2 bg-black/30 border border-white/10 rounded-lg text-sm focus:border-violet-500 focus:outline-none transition-colors cursor-pointer"
            >
              <option value="newest">Más recientes</option>
              <option value="oldest">Más antiguos</option>
            </select>
          </div>
        </div>

        {/* Indicadores de filtros activos */}
        {hasActiveFilters && (
          <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
            <span className="text-xs text-zinc-400">Filtros activos:</span>
            {filterSigner && (
              <span className="text-xs px-2 py-1 bg-blue-600/20 border border-blue-500/30 rounded">
                Firmante: {filterSigner}
              </span>
            )}
            {filterDateFrom && (
              <span className="text-xs px-2 py-1 bg-green-600/20 border border-green-500/30 rounded">
                Desde: {new Date(filterDateFrom).toLocaleDateString('es-ES')}
              </span>
            )}
            {filterDateTo && (
              <span className="text-xs px-2 py-1 bg-green-600/20 border border-green-500/30 rounded">
                Hasta: {new Date(filterDateTo).toLocaleDateString('es-ES')}
              </span>
            )}
            {sortBy !== 'newest' && (
              <span className="text-xs px-2 py-1 bg-violet-600/20 border border-violet-500/30 rounded">
                Orden: Más antiguos primero
              </span>
            )}
          </div>
        )}
      </div>

      {/* Lista de documentos */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-8">
          {items.length === 0 ? (
            <p className="text-zinc-500">No hay documentos almacenados.</p>
          ) : (
            <div className="space-y-2">
              <p className="text-zinc-500">No se encontraron documentos con los filtros aplicados.</p>
              <button
                onClick={clearFilters}
                className="text-xs px-4 py-2 bg-violet-600/20 hover:bg-violet-600/30 border border-violet-500/30 rounded-lg transition-all"
              >
                Limpiar filtros
              </button>
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="space-y-3">
            <p className="text-xs text-zinc-400 animate-fade-in">
              Mostrando {filteredItems.length} de {items.length} documentos
              <span className="ml-3 text-zinc-500">Click en cada registro para ver detalles</span>
            </p>
            {filteredItems.map((it, idx) => {
            const isExpanded = expandedItems.has(idx);
            return (
              <div 
                key={idx} 
                className="bg-zinc-800/50 rounded-lg border border-white/10 hover:border-violet-500/50 transition-all animate-slide-in-left overflow-hidden"
                style={{ animationDelay: `${idx * 0.05}s` }}
              >
                {/* Resumen - Siempre visible */}
                <button
                  onClick={() => toggleExpand(idx)}
                  className="w-full p-4 flex items-center justify-between hover:bg-white/5 transition-colors text-left"
                >
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="text-3xl flex-shrink-0">📄</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-semibold text-violet-400">Documento #{idx + 1}</span>
                        <span className="text-xs px-2 py-0.5 bg-violet-600/30 rounded-full">
                          {new Date(it.timestamp * 1000).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                        <div className="truncate">
                          <span className="text-zinc-500">Hash: </span>
                          <span className="font-mono text-violet-400">{it.hash.substring(0, 10)}...{it.hash.substring(it.hash.length - 8)}</span>
                        </div>
                        <div>
                          <span className="text-zinc-500">Firmante: </span>
                          <span className="font-mono text-blue-400">{it.signer}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className={`text-xl transition-transform duration-300 flex-shrink-0 ml-2 ${isExpanded ? 'rotate-90' : ''}`}>
                    ▶
                  </div>
                </button>

                {/* Detalles completos - Mostrar solo cuando está expandido */}
                {isExpanded && (
                  <div className="px-4 pb-4 space-y-3 animate-expand-down border-t border-white/5" style={{ overflow: 'hidden' }}>
                    <div>
                      <span className="text-xs text-zinc-400 block mb-1">Hash Completo del Documento:</span>
                      <div className="flex items-center gap-2">
                        <p className="font-mono text-xs break-all text-violet-400 bg-black/30 p-2 rounded flex-1">{it.hash}</p>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            copyAddress(it.hash);
                          }}
                          className="text-xs px-2 py-1 bg-violet-600/30 hover:bg-violet-600/50 rounded transition-colors shrink-0"
                          title="Copiar hash"
                        >
                          📋
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="p-3 bg-blue-900/20 border border-blue-500/30 rounded">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-semibold text-blue-400">👤 FIRMANTE:</span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              copyAddress(it.signer);
                            }}
                            className="text-xs px-2 py-1 bg-blue-600/30 hover:bg-blue-600/50 rounded transition-colors"
                            title="Copiar dirección del firmante"
                          >
                            📋 Copiar
                          </button>
                        </div>
                        <p className="font-mono text-xs break-all text-white bg-black/30 p-2 rounded">{it.signer}</p>
                      </div>

                      <div className="p-3 bg-green-900/20 border border-green-500/30 rounded">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-semibold text-green-400">📄 DESTINATARIO:</span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              copyAddress(CONTRACT_ADDRESS);
                            }}
                            className="text-xs px-2 py-1 bg-green-600/30 hover:bg-green-600/50 rounded transition-colors"
                            title="Copiar dirección del contrato"
                          >
                            📋 Copiar
                          </button>
                        </div>
                        <p className="font-mono text-xs break-all text-white bg-black/30 p-2 rounded">{CONTRACT_ADDRESS}</p>
                      </div>
                    </div>

                    <div>
                      <span className="text-xs text-zinc-400 block mb-1">📅 Fecha y Hora Completa:</span>
                      <p className="text-xs bg-black/30 p-2 rounded">
                        {new Date(it.timestamp * 1000).toLocaleString('es-ES', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>

                    {/* IPFS Section */}
                    {it.ipfsCID && (
                      <div className="p-3 bg-cyan-900/20 border border-cyan-500/30 rounded space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-cyan-400">📦 ALMACENADO EN IPFS:</span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              copyAddress(it.ipfsCID);
                            }}
                            className="text-xs px-2 py-1 bg-cyan-600/30 hover:bg-cyan-600/50 rounded transition-colors"
                            title="Copiar CID de IPFS"
                          >
                            📋 Copiar CID
                          </button>
                        </div>
                        <p className="font-mono text-xs break-all text-white bg-black/30 p-2 rounded">{it.ipfsCID}</p>
                        
                        <div className="flex gap-2 pt-2">
                          <a
                            href={getIPFSGatewayURL(it.ipfsCID)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 text-xs px-3 py-2 bg-cyan-600/30 hover:bg-cyan-600/50 rounded transition-colors text-center"
                          >
                            🌐 Ver en Gateway
                          </a>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDownloadIPFS(it.ipfsCID, it.fileName || `document-${idx}`);
                            }}
                            disabled={downloadingCID === it.ipfsCID}
                            className="flex-1 text-xs px-3 py-2 bg-cyan-600/30 hover:bg-cyan-600/50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {downloadingCID === it.ipfsCID ? '⏳ Descargando...' : '💾 Descargar'}
                          </button>
                        </div>
                      </div>
                    )}

                    <div>
                      <span className="text-xs text-zinc-400 block mb-1">✍️ Firma Digital Completa:</span>
                      <div className="flex items-center gap-2">
                        <p className="font-mono text-xs break-all bg-black/30 p-2 rounded flex-1">{it.signature}</p>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            copyAddress(it.signature);
                          }}
                          className="text-xs px-2 py-1 bg-zinc-600/30 hover:bg-zinc-600/50 rounded transition-colors shrink-0"
                          title="Copiar firma"
                        >
                          📋
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </>
      )}
    </div>
  );
}
