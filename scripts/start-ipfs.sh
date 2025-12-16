#!/bin/bash

# Script para iniciar IPFS daemon en background
# Uso: ./start-ipfs.sh

echo "🚀 Iniciando IPFS daemon..."

# Verificar si IPFS está instalado
if ! command -v ipfs &> /dev/null; then
    echo "❌ Error: IPFS no está instalado"
    echo "Por favor, instala IPFS Kubo desde https://docs.ipfs.tech/install/"
    exit 1
fi

# Verificar si ya hay un daemon corriendo
if pgrep -x "ipfs" > /dev/null; then
    echo "⚠️  IPFS daemon ya está corriendo"
    echo "Para reiniciarlo, primero ejecuta: pkill ipfs"
    exit 0
fi

# Inicializar IPFS si no existe el repositorio
if [ ! -d "$HOME/.ipfs" ]; then
    echo "📁 Inicializando repositorio IPFS..."
    ipfs init
fi

# Configurar CORS para permitir acceso desde el frontend
echo "⚙️  Configurando CORS..."
ipfs config Addresses.API /ip4/127.0.0.1/tcp/5001
ipfs config Addresses.Gateway /ip4/127.0.0.1/tcp/8080
ipfs config --json API.HTTPHeaders.Access-Control-Allow-Origin '["http://localhost:3000", "http://127.0.0.1:3000"]'
ipfs config --json API.HTTPHeaders.Access-Control-Allow-Methods '["PUT", "POST", "GET"]'

# Iniciar daemon en background
echo "▶️  Iniciando daemon IPFS..."
nohup ipfs daemon > /tmp/ipfs-daemon.log 2>&1 &

# Esperar a que el daemon esté listo
sleep 3

# Verificar que está corriendo
if curl -s http://127.0.0.1:5001/api/v0/version > /dev/null; then
    echo "✅ IPFS daemon iniciado correctamente"
    echo "📊 API: http://127.0.0.1:5001"
    echo "🌐 Gateway: http://127.0.0.1:8080"
    echo "📝 Logs: /tmp/ipfs-daemon.log"
else
    echo "❌ Error: IPFS daemon no se pudo iniciar"
    echo "Revisa los logs en /tmp/ipfs-daemon.log"
    exit 1
fi
