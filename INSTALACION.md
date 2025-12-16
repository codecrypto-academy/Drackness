# 🚀 GUÍA DE INSTALACIÓN PASO A PASO

Esta guía te llevará desde cero hasta tener la aplicación completamente funcional.

---

## ⏱️ Tiempo Estimado

- **Instalación de dependencias**: 10-15 minutos
- **Configuración**: 5 minutos
- **Prueba de la aplicación**: 5 minutos
- **Total**: ~25 minutos

---

## 📋 PASO 1: Verificar Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

### Node.js v18+
```bash
node --version
```
✅ **Debe mostrar**: v18.0.0 o superior

❌ **Si no está instalado**:
- Descarga desde: https://nodejs.org/
- Versión recomendada: LTS (Long Term Support)

### Foundry (Forge, Cast, Anvil)
```bash
forge --version
```
✅ **Debe mostrar**: forge 0.2.0 o similar

❌ **Si no está instalado**:
```bash
# En Linux/macOS:
curl -L https://foundry.paradigm.xyz | bash
foundryup

# En Windows (usar WSL):
# 1. Instalar WSL: https://docs.microsoft.com/en-us/windows/wsl/install
# 2. Ejecutar los comandos anteriores dentro de WSL
```

### IPFS Kubo (para almacenamiento descentralizado)
```bash
ipfs --version
```
✅ **Debe mostrar**: ipfs version 0.24.0 o superior

❌ **Si no está instalado**:
```bash
# Linux/macOS:
wget https://dist.ipfs.tech/kubo/v0.24.0/kubo_v0.24.0_linux-amd64.tar.gz
tar -xvzf kubo_v0.24.0_linux-amd64.tar.gz
cd kubo
sudo bash install.sh
ipfs --version

# Inicializar IPFS (solo primera vez):
ipfs init

# Iniciar daemon (necesario antes de usar la app):
bash scripts/start-ipfs.sh
```

**Nota**: La aplicación funciona parcialmente sin IPFS, pero necesitas el daemon corriendo para almacenar y recuperar archivos completos.

### Git
```bash
git --version
```
✅ **Debe mostrar**: git version 2.x.x

❌ **Si no está instalado**:
- Linux: `sudo apt install git`
- macOS: `brew install git`
- Windows: https://git-scm.com/download/win

---

## 📦 PASO 2: Clonar el Repositorio

```bash
# Navega a la carpeta donde quieres el proyecto
cd ~/Documentos  # o la carpeta que prefieras

# Clona el repositorio
git clone <URL_DEL_REPOSITORIO>

# Entra a la carpeta del proyecto
cd documentSignStorageFLG
```

---

## 🔧 PASO 3: Instalar Dependencias del Frontend

```bash
# Entra a la carpeta del frontend
cd frontend

# Instala las dependencias con npm
npm install
```

⏳ **Esto tomará 1-2 minutos**. Verás algo como:
```
added 345 packages in 54s
```

---

## 🔐 PASO 4: Configurar Variables de Entorno

### Opción A: Copiar desde el ejemplo (Recomendado)

```bash
# Asegúrate de estar en la carpeta frontend/
cd frontend  # si no estás ya ahí

# Copia el archivo de ejemplo
cp .env.example .env.local
```

### Opción B: Crear manualmente

Crea un archivo llamado `.env.local` dentro de `frontend/` con este contenido:

```env
NEXT_PUBLIC_CONTRACT_ADDRESS=
NEXT_PUBLIC_RPC_URL=http://localhost:8545
NEXT_PUBLIC_CHAIN_ID=31337
NEXT_PUBLIC_MNEMONIC="test test test test test test test test test test test junk"
```

**NOTA**: La dirección del contrato se llenará después del despliegue.

---

## ⛓️ PASO 5: Iniciar Anvil (Blockchain Local)

Abre una **nueva terminal** (mantén esta terminal abierta):

```bash
anvil
```

✅ **Deberías ver**:
```
                             _   _
                            (_) | |
      __ _   _ __   __   __  _  | |
     / _` | | '_ \  \ \ / / | | | |
    | (_| | | | | |  \ V /  | | | |
     \__,_| |_| |_|   \_/   |_| |_|

    0.2.0 (...)

Available Accounts
==================
(0) 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 (10000.000000000000000000 ETH)
(1) 0x70997970C51812dc3A010C7d01b50e0d17dc79C8 (10000.000000000000000000 ETH)
...

Listening on 127.0.0.1:8545
```

🔴 **No cierres esta terminal** - Anvil debe seguir corriendo.

---

## 📝 PASO 6: Desplegar el Smart Contract

Abre **otra terminal nueva**:

```bash
# Navega a la carpeta de contratos
cd documentSignStorageFLG/contracts

# Despliega el contrato
PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 \
forge script script/Deploy.s.sol \
  --rpc-url http://localhost:8545 \
  --broadcast
```

✅ **Busca esta línea en la salida**:
```
##### anvil-hardhat
✅  [Success] Hash: 0x...
Contract Address: 0x5FbDB2315678afecb367f032d93F642f64180aa3
```

📋 **COPIA LA DIRECCIÓN DEL CONTRATO** - la necesitarás en el siguiente paso.

---

## 🔄 PASO 7: Actualizar .env.local con la Dirección del Contrato

Edita el archivo `frontend/.env.local` y pega la dirección:

```env
NEXT_PUBLIC_CONTRACT_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
NEXT_PUBLIC_RPC_URL=http://localhost:8545
NEXT_PUBLIC_CHAIN_ID=31337
NEXT_PUBLIC_MNEMONIC="test test test test test test test test test test test junk"
```

⚠️ **Reemplaza** `0x5FbDB2315678afecb367f032d93F642f64180aa3` con la dirección que copiaste.

---

## 🌐 PASO 8: Iniciar el Frontend

En **otra terminal nueva** (la tercera):

```bash
# Navega a la carpeta del frontend
cd documentSignStorageFLG/frontend

# Inicia el servidor de desarrollo
npm run dev
```

✅ **Deberías ver**:
```
  ▲ Next.js 15.0.3
  - Local:        http://localhost:3000
  - Network:      http://192.168.x.x:3000

 ✓ Ready in 2.1s
```

---

## 🎉 PASO 9: Abrir la Aplicación

Abre tu navegador y ve a:

🌐 **http://localhost:3000**

Deberías ver la aplicación con:
- Botón "🔗 Conectar Wallet" en la parte superior
- Tres pestañas: Upload & Sign, Verify, History

---

## ✅ PASO 10: Prueba Rápida

### 1. Conectar Wallet
- Click en "Conectar Wallet"
- Selecciona "Wallet 0" del dropdown
- Verás la dirección conectada

### 2. Firmar un Documento
- Ve a "Upload & Sign"
- **Arrastra y suelta** un archivo en la zona delimitada (o haz click)
- Verás animaciones mientras se procesa
- Click en "① Sign Document"
- Confirma el alert
- Click en "② Store on Blockchain"
- Confirma el segundo alert
- ¡Verás el transaction hash!

### 3. Verificar el Documento
- Ve a "Verify"
- **Arrastra y suelta** el MISMO archivo (o haz click)
- Pega la dirección de Wallet 0
- Click en "Verify Document"
- Deberías ver: ✅ **VÁLIDO** con animación

### 4. Explorar el Historial
- Ve a "History"
- Verás el documento almacenado
- **Prueba los filtros**:
  - Filtra por dirección del firmante
  - Filtra por rango de fechas
  - Cambia el orden (más recientes/antiguos)
- Click en "📊 Exportar CSV" para descargar los datos
- Click en un registro para expandirlo y ver todos los detalles

### 5. Cambiar el Tema
- En la esquina superior derecha, junto a "Conectar Wallet"
- Click en el icono **☀️** o **🌙**
- Observa las transiciones suaves entre modo claro y oscuro
- Tu preferencia se guarda automáticamente
- Ve a "History"
- Verás el documento que acabas de almacenar

---

## 🎯 Resumen: Tienes 3 Terminales Abiertas

1. **Terminal 1**: Anvil corriendo (`anvil`)
2. **Terminal 2**: Puedes cerrarla después del deploy
3. **Terminal 3**: Frontend corriendo (`npm run dev`)

---

## 🛑 Cómo Detener Todo

Cuando termines de usar la aplicación:

1. **Terminal 3 (Frontend)**: Presiona `Ctrl+C`
2. **Terminal 1 (Anvil)**: Presiona `Ctrl+C`

---

## 🔄 Cómo Volver a Iniciar

La próxima vez que quieras usar la app:

```bash
# Terminal 1
anvil

# Terminal 2
cd documentSignStorageFLG/frontend
npm run dev
```

⚠️ **IMPORTANTE**: Si reinicias Anvil, tendrás que:
1. Redesplegar el contrato (Paso 6)
2. Actualizar `.env.local` con la nueva dirección (Paso 7)
3. Reiniciar el frontend

---

## 🐛 Solución de Problemas Comunes

### Error: "Cannot connect to RPC"

**Problema**: Anvil no está corriendo

**Solución**:
```bash
# Verifica si Anvil está corriendo
curl -X POST -H "Content-Type: application/json" \
  --data '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' \
  http://localhost:8545

# Si no responde, inicia Anvil:
anvil
```

---

### Error: "Contract not deployed"

**Problema**: La dirección en `.env.local` es incorrecta

**Solución**:
1. Verifica que `.env.local` tenga la dirección correcta
2. Si reinicias Anvil, debes redesplegar el contrato
3. Reinicia el servidor Next.js después de cambiar `.env.local`

---

### Error: "npm install" falla

**Problema**: Versión de Node.js incorrecta

**Solución**:
```bash
# Verifica tu versión de Node
node --version

# Debe ser v18 o superior
# Si no, actualiza Node.js desde nodejs.org
```

---

### El frontend no carga

**Problema**: Puerto 3000 ocupado

**Solución**:
```bash
# Inicia en otro puerto
npm run dev -- -p 3001

# Luego abre http://localhost:3001
```

---

### Error de hidratación en React

**Problema**: Caché del navegador

**Solución**:
- Haz un hard refresh: `Ctrl+Shift+R` (Windows/Linux) o `Cmd+Shift+R` (Mac)
- O borra el caché del navegador

---

### El drag & drop no funciona

**Problema**: No puedo arrastrar archivos

**Solución**:
- Usa un navegador moderno (Chrome, Firefox, Edge actualizado)
- Arrastra sobre la zona con borde punteado
- Como alternativa, haz click en la zona para usar el selector tradicional

---

### Los filtros no muestran resultados

**Problema**: El historial aparece vacío al filtrar

**Solución**:
- Click en "✕ Limpiar" para resetear todos los filtros
- Verifica que las fechas estén en el formato correcto
- Asegúrate de que la dirección del firmante sea válida

---

### El tema no cambia

**Problema**: El toggle light/dark no funciona

**Solución**:
- Borra el localStorage: F12 > Application > Local Storage > Clear
- Haz hard refresh
- Verifica que JavaScript esté habilitado en tu navegador

---

### IPFS no conecta

**Problema**: Indicador muestra "IPFS: ❌ Desconectado"

**Solución**:
```bash
# Verifica que el daemon esté corriendo
ipfs id

# Si no está corriendo, inícialo
bash scripts/start-ipfs.sh

# Verifica la API
curl http://127.0.0.1:5001/api/v0/version

# Verifica el gateway
curl http://127.0.0.1:8080/ipfs/bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi
```

---

### Toast notifications no aparecen

**Problema**: No veo notificaciones emergentes

**Solución**:
- Verifica instalación: `cd frontend && npm list react-hot-toast`
- Limpia caché: `rm -rf .next`
- Reinicia servidor: `npm run dev`
- Revisa consola del navegador (F12) para errores

---

### Responsive no funciona en móvil

**Problema**: La interfaz se ve mal en dispositivos móviles

**Solución**:
- Limpia caché del navegador
- Usa Chrome DevTools en modo responsive (F12 → Toggle device toolbar)
- Verifica viewport meta tag está presente
- Prueba diferentes breakpoints: 320px (móvil pequeño), 375px (iPhone), 768px (tablet)

---

## 📞 ¿Necesitas Ayuda?

Si encuentras problemas:

1. ✅ Revisa esta guía desde el principio
2. ✅ Lee la sección de "Solución de Problemas" en README.md
3. ✅ Verifica los logs en la consola del navegador (F12)
4. ✅ Contacta al instructor o abre un issue en GitHub

---

## 🎓 Próximos Pasos

Una vez que todo funcione:

1. 📖 Lee el README.md completo para entender la arquitectura
2. 🧪 Ejecuta los tests del smart contract: `forge test -vv`
3. 📝 Revisa los comentarios en el código
4. 🔧 Experimenta con las nuevas features:
   - **IPFS**: Almacena y recupera archivos completos
   - **Toast Notifications**: Observa las notificaciones no intrusivas
   - **Drag & Drop**: Arrastra archivos directamente
   - **Filtros**: Busca documentos por firmante o fecha
   - **Exportar CSV**: Descarga el historial completo (incluye CID y fileName)
   - **Temas**: Cambia entre modo claro y oscuro
   - **Animaciones**: Observa las transiciones visuales
   - **Responsive**: Prueba en móvil con Chrome DevTools
   - **Validación de firmante**: Intenta firmar con otra wallet
5. 🚀 Intenta agregar nuevas funcionalidades

---

**¡Felicitaciones! 🎉 Tienes una dApp completamente funcional con IPFS, toast notifications y diseño responsive.**
