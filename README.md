# 📄 Document Registry dApp + IPFS

Aplicación descentralizada (dApp) para almacenar y verificar la autenticidad de documentos usando blockchain Ethereum e IPFS.

## 🎯 ¿Qué hace esta aplicación?

Esta dApp permite:
- ✅ **Firmar documentos digitalmente** - Crea una firma criptográfica única
- ✅ **Almacenar en blockchain** - Guarda el hash del documento de forma inmutable
- ✅ **IPFS Integration** - Almacena el archivo completo en IPFS descentralizado
- ✅ **Verificar autenticidad** - Comprueba si un documento fue modificado
- ✅ **Ver historial** - Consulta todos los documentos almacenados con filtros avanzados
- ✅ **Descargar desde IPFS** - Recupera archivos almacenados con su extensión original
- ✅ **Drag & Drop** - Sube archivos arrastrando y soltando
- ✅ **Exportar CSV** - Descarga el historial completo
- ✅ **Dark/Light Mode** - Tema oscuro y Cyber Mode (cyan)
- ✅ **Animaciones modernas** - Transiciones fluidas y efectos visuales
- ✅ **Toast Notifications** - Notificaciones no intrusivas para cada acción
- ✅ **Responsive Design** - Optimizado para móviles, tablets y desktop

**Arquitectura híbrida**: 
- **Blockchain**: Hash del documento + firma digital + CID de IPFS
- **IPFS**: Archivo completo descentralizado

## ✨ Características Destacadas

### 📦 Almacenamiento IPFS
- **Nodo local**: IPFS Kubo daemon corriendo en tu máquina
- **Descentralizado**: Los archivos se distribuyen en la red IPFS
- **Content Addressing**: Cada archivo tiene un CID único
- **Gateway local**: Acceso HTTP a archivos en http://127.0.0.1:8080
- **API local**: Subida de archivos en http://127.0.0.1:5001
- **Descarga directa**: Recupera archivos desde el historial
- **Indicador de estado**: Muestra si IPFS está conectado

### 🎨 Interfaz Moderna
- **Cyber Mode**: Tema futurista con acentos cyan y slate oscuro
- **Dark Mode**: Tema oscuro con tonos violeta
- **Animaciones fluidas**: Transiciones tipo libro al cambiar tabs
- **Fondo animado**: Cadena de bloques en movimiento con opacidad mejorada
- **Efectos hover**: Escalado y glow en elementos interactivos
- **Toast Notifications**: Sistema de notificaciones no intrusivas con react-hot-toast
- **Responsive Mobile**: Diseño adaptativo con breakpoints para móvil, tablet y desktop
- **Accesibilidad**: Touch targets mínimo 44x44px, scroll horizontal en tabs móviles

### 📁 Gestión de Archivos
- **Drag & Drop**: Arrastra archivos para subirlos
- **Validación automática**: Hash SHA-256 calculado en el navegador
- **Subida a IPFS**: Automática cuando IPFS está disponible
- **Feedback visual**: Emojis, animaciones y toast notifications durante el proceso
- **Soporte universal**: Cualquier tipo de archivo
- **Extensión preservada**: Campo fileName en blockchain mantiene extensión original
- **Validación de firmante**: Verifica que la firma corresponda a la wallet activa antes de almacenar

### 🔍 Historial Avanzado
- **Filtros múltiples**: Por firmante, fecha desde/hasta
- **Búsqueda contains**: Filtra por dirección parcial o completa
- **Ordenamiento**: Ascendente/descendente por fecha
- **Exportación CSV**: Descarga todos los registros (incluye CID IPFS y fileName)
- **Vista expandible**: Click para ver detalles completos
- **Enlaces IPFS**: Botón para ver en gateway y descargar con extensión original
- **Direcciones completas**: Sin truncar en el listado
- **Toast notifications**: Confirmación de descarga IPFS, copiar, exportar CSV

### 💼 Gestión de Wallets
- **10 Wallets Anvil**: Selector con las cuentas pre-financiadas
- **Balance en tiempo real**: Muestra ETH disponible (actualizado cada 5s)
- **Cambio rápido**: Switch entre wallets sin recargar
- **Copiar dirección**: Un click para copiar al portapapeles con toast de confirmación
- **Sin MetaMask**: Sistema integrado, no requiere extensiones

---

## 🎨 Sistema de Notificaciones (Toast)

La aplicación usa **react-hot-toast** para notificaciones no intrusivas:

### Tipos de Toast
- ✅ **Success** (verde): Acciones completadas exitosamente
- ❌ **Error** (rojo): Errores con mensajes descriptivos
- ⏳ **Loading** (spinner): Operaciones en progreso (IPFS, blockchain)

### Eventos Notificados
- **DocumentSigner**:
  - ✍️ Firma generada
  - ⛓️ Documento almacenado en blockchain
  - 📋 Hash copiado al portapapeles
  - 📋 Dirección copiada
  - ⚠️ Documento duplicado
  - 🚫 Firma inválida (firmante diferente a wallet activa)
  - 💰 Saldo insuficiente para gas
  
- **DocumentVerifier**:
  - ✅ Documento válido (muestra información)
  - ❌ Firma inválida
  - 📋 Hash/dirección copiada
  
- **DocumentHistory**:
  - 📦 Descargando desde IPFS... → 📥 Descarga completa
  - 📋 Copiado al portapapeles
  - 📊 CSV exportado
  
- **FileUploader**:
  - 📦 Subiendo a IPFS...
  - ✅ Archivo subido exitosamente

### Características
- **Posición**: Esquina inferior derecha (bottom-right)
- **Auto-dismiss**: Desaparecen después de 4 segundos
- **Tema oscuro**: Estilo consistente con la UI
- **No bloquea**: La interfaz sigue siendo interactiva
- **Iconos personalizados**: Emojis claros para cada tipo de acción

---

## 🏗️ Arquitectura del Proyecto

```
documentSignStorageFLG/
├── contracts/              # Smart contracts (Solidity + Foundry)
│   ├── src/               # Código del contrato
│   ├── test/              # Tests del contrato
│   └── script/            # Scripts de despliegue
│
├── scripts/               # Scripts de utilidad
│   └── start-ipfs.sh     # Iniciar daemon IPFS
│
└── frontend/              # Interfaz web (Next.js + React)
    ├── src/
    │   ├── app/          # Páginas de la aplicación
    │   ├── components/   # Componentes React
    │   ├── contexts/     # Context API (estado global)
    │   ├── hooks/        # Custom hooks
    │   ├── utils/        # Funciones auxiliares (incluye IPFS)
    │   └── constants/    # Constantes y ABI
    └── .env.local        # Variables de entorno
```

---

## 🚀 Instalación Rápida

### Requisitos Previos

Antes de comenzar, necesitas tener instalado:

1. **Node.js v18+**
   ```bash
   node --version  # Debe mostrar v18 o superior
   ```

2. **Foundry** (para smart contracts)
   ```bash
   curl -L https://foundry.paradigm.xyz | bash
   foundryup
   ```

3. **IPFS Kubo** (para almacenamiento descentralizado)
   ```bash
   # Linux/Mac
   wget https://dist.ipfs.tech/kubo/v0.24.0/kubo_v0.24.0_linux-amd64.tar.gz
   tar -xvzf kubo_v0.24.0_linux-amd64.tar.gz
   cd kubo
   sudo ./install.sh
   
   # Verificar instalación
   ipfs --version
   ```

4. **Git**
   ```bash
   git --version
   ```

### Paso 1: Clonar el repositorio

```bash
git clone <url-del-repositorio>
cd documentSignStorageFLG
```

### Paso 2: Instalar dependencias del frontend

```bash
cd frontend
npm install
```

### Paso 3: Configurar variables de entorno

Crea el archivo `.env.local` en la carpeta `frontend/`:

```bash
cd frontend
cp .env.example .env.local
```

Edita `.env.local` con estos valores:

```env
# Dirección del contrato desplegado (se actualizará después del despliegue)
NEXT_PUBLIC_CONTRACT_ADDRESS=0x0DCd1Bf9A1b36cE34237eEaFef220932846BCD82

# URL del nodo Ethereum local (Anvil)
NEXT_PUBLIC_RPC_URL=http://localhost:8545

# ID de la red (31337 = Anvil local)
NEXT_PUBLIC_CHAIN_ID=31337

# Mnemonic de Anvil (NO USAR EN PRODUCCIÓN)
NEXT_PUBLIC_MNEMONIC="test test test test test test test test test test test junk"

# IPFS Configuration
NEXT_PUBLIC_IPFS_API_URL=http://127.0.0.1:5001
NEXT_PUBLIC_IPFS_GATEWAY_URL=http://127.0.0.1:8080
```

**⚠️ IMPORTANTE**: Estas claves son solo para desarrollo local. NUNCA uses estas credenciales en producción.

---

## 🎮 Cómo Usar la Aplicación

### Terminal 1: Iniciar IPFS Daemon

```bash
# Opción A: Usar el script automático
./scripts/start-ipfs.sh

# Opción B: Manual
ipfs daemon
```

Esto iniciará el daemon IPFS en:
- **API**: `http://127.0.0.1:5001`
- **Gateway**: `http://127.0.0.1:8080`

### Terminal 2: Iniciar Anvil (blockchain local)

```bash
anvil
```

Esto iniciará un nodo Ethereum local en `http://localhost:8545` con 10 wallets pre-financiadas.

### Terminal 3: Desplegar el Smart Contract

```bash
cd contracts
PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 \
forge script script/Deploy.s.sol \
  --rpc-url http://localhost:8545 \
  --broadcast
```

**Copia la dirección del contrato** que aparece en la salida (algo como `0x0DCd...`).

### Terminal 4: Iniciar el Frontend

```bash
cd frontend
npm run dev
```

La aplicación estará disponible en: **http://localhost:3000**

---

## 📖 Guía de Uso Paso a Paso

### 1. Conectar Wallet

1. Abre http://localhost:3000
2. Haz click en **"🔗 Conectar Wallet"**
3. Selecciona una de las 10 wallets disponibles (recomendado: Wallet 0)

### 2. Firmar y Almacenar un Documento

1. Ve a la pestaña **"📤 Upload & Sign"**
2. **Arrastra y suelta** un archivo o haz click en la zona de carga
   - Verás una animación mientras se procesa el archivo
   - Si IPFS está disponible, se subirá automáticamente
3. Se calculará automáticamente el hash del documento
   - También verás el **IPFS CID** si fue subido exitosamente
4. Haz click en **"① Sign Document"**
   - Confirma en el alert que aparece
   - Se generará una firma digital
5. Haz click en **"② Store on Blockchain"**
   - Confirma la transacción (incluye el CID de IPFS)
   - ¡Tu documento ahora está registrado en blockchain e IPFS!
6. Verás el **Transaction Hash** - guárdalo como comprobante

### 3. Verificar un Documento

1. Ve a la pestaña **"✓ Verify"**
2. Sube el **mismo archivo** que firmaste antes (drag & drop o click)
3. Pega la **dirección de la wallet** que lo firmó
4. Haz click en **"Verify Document"**
5. Resultado:
   - ✅ **VÁLIDO**: El documento no ha sido modificado (muestra información)
   - ❌ **INVÁLIDO**: El documento fue alterado o no existe (solo toast error)

**Nota**: Ahora usa toast notifications en lugar de alerts bloqueantes.

### 4. Descargar desde IPFS

1. Ve a la pestaña **"📜 History"**
2. Localiza el documento que quieres recuperar
3. Haz click en el registro para expandir detalles
4. En la sección **"IPFS"** verás:
   - **Ver en Gateway**: Abre el archivo en el navegador
   - **Descargar**: Descarga el archivo a tu computadora con su extensión original
5. El archivo se descarga directamente desde IPFS
6. Verás una toast notification:
   - ⏳ "📦 Descargando desde IPFS..."
   - ✅ "📥 Archivo descargado exitosamente"
### 4. Ver y Filtrar Historial de Documentos

1. Ve a la pestaña **"� History"**
2. Usa los **filtros de búsqueda**:
   - **Firmante**: Filtra por dirección (completa o parcial)
   - **Desde/Hasta**: Filtra por rango de fechas
   - **Ordenar**: Más recientes o más antiguos primero
3. **Exporta los datos**: Click en "📊 Exportar CSV" para descargar (incluye CID IPFS y fileName)
4. Haz click en cualquier registro para expandir y ver:
   - Hash completo del documento
   - Dirección del firmante
   - Fecha y hora de la firma
   - Firma digital completa
   - CID de IPFS (si existe)
   - Nombre original del archivo con extensión
5. Usa los botones de copiar (📋) para copiar hashes, direcciones o firmas
6. Todas las acciones muestran toast notifications de confirmación

### 5. Cambiar Tema (Light/Dark Mode)

1. En la esquina superior derecha, junto al selector de wallet
2. Click en el icono **☀️** (modo oscuro) o **🌙** (modo claro)
3. El tema se guarda automáticamente en tu navegador

### 6. Uso en Dispositivos Móviles

La aplicación está optimizada para móviles con:
- **Header responsive**: Se ajusta al ancho de pantalla
- **Tabs deslizables**: Desliza horizontalmente para ver todas las pestañas
- **Botones táctiles**: Tamaño mínimo 44x44px para fácil pulsación
- **Contenido adaptativo**: Padding reducido en pantallas pequeñas
- **FAB reducido**: Botón flotante de 3rem en móvil
- **Toast visible**: Notificaciones legibles en pantallas pequeñas

---

## 🔧 Variables de Entorno Explicadas

Archivo: `frontend/.env.local`

| Variable | Descripción | Valor por Defecto |
|----------|-------------|-------------------|
| `NEXT_PUBLIC_CONTRACT_ADDRESS` | Dirección del smart contract desplegado | Se actualiza al desplegar |
| `NEXT_PUBLIC_RPC_URL` | URL del nodo Ethereum | `http://localhost:8545` |
| `NEXT_PUBLIC_CHAIN_ID` | ID de la red blockchain | `31337` (Anvil local) |
| `NEXT_PUBLIC_MNEMONIC` | Frase semilla para derivar wallets | Mnemonic de Anvil (solo dev) |
| `NEXT_PUBLIC_IPFS_API_URL` | URL de la API IPFS local | `http://127.0.0.1:5001` |
| `NEXT_PUBLIC_IPFS_GATEWAY_URL` | URL del gateway IPFS local | `http://127.0.0.1:8080` |

**Seguridad**:
- ✅ El prefijo `NEXT_PUBLIC_` expone estas variables al navegador
- ⚠️ NUNCA incluyas claves privadas reales aquí
- ⚠️ En producción, usa variables de entorno del servidor

---

## 🧪 Ejecutar Tests

### Tests del Smart Contract

```bash
cd contracts

# Ejecutar todos los tests
forge test

# Tests con detalles
forge test -vv

# Ver cobertura de código
forge coverage
```

**Resultado esperado**: 24/24 tests pasando ✅

### Tests que se ejecutan:

- ✅ Almacenar documento correctamente
- ✅ Rechazar documentos duplicados
- ✅ Verificar firma válida
- ✅ Detectar firma inválida
- ✅ Detectar firmante incorrecto
- ✅ Obtener información del documento
- ✅ Contar documentos
- ✅ Indexar documentos
- ✅ Manejar casos edge (firma vacía, hash cero, etc.)

---

## 🏛️ Smart Contract - Funciones Principales

### `storeDocumentHash()`
Almacena el hash de un documento en la blockchain.

**Parámetros**:
- `_hash`: Hash keccak256 del documento
- `_timestamp`: Momento de la firma
- `_signature`: Firma digital
- `_signer`: Dirección del firmante


---

## 🛠️ Tecnologías Utilizadas

### Smart Contracts
- **Solidity ^0.8.13**: Lenguaje del contrato
- **Foundry**: Framework de desarrollo y testing
- **Anvil**: Nodo Ethereum local

### Frontend
- **Next.js 15.0.3**: Framework React
- **TypeScript**: Tipado estático
- **Ethers.js v6**: Librería para interactuar con Ethereum
- **Tailwind CSS**: Estilos utility-first
- **React Hooks**: useState, useEffect, useContext

---

## 📁 Estructura del .gitignore

El proyecto incluye `.gitignore` configurado para excluir:

**Contracts**:
- `cache/` - Caché de compilación
- `out/` - Archivos compilados
- `broadcast/` - Logs de deploy
- `lib/` - Dependencias de Foundry

**Frontend**:
- `node_modules/` - Dependencias npm
- `.next/` - Build de Next.js
- `.env.local` - Variables de entorno (¡sensible!)

---

## 🚧 Solución de Problemas

### El contrato no se despliega

**Error**: `Connection refused`

**Solución**: Verifica que Anvil esté corriendo:
```bash
curl -X POST -H "Content-Type: application/json" \
  --data '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' \
  http://localhost:8545
```

### El frontend no conecta con el contrato

**Error**: `Contract call failed`

**Solución**:
1. Verifica que `.env.local` tenga la dirección correcta del contrato
2. Reinicia el servidor Next.js
3. Limpia caché: `rm -rf .next`

### Error de hidratación en React

**Error**: `Hydration error`

**Solución**: Haz hard refresh (Ctrl+Shift+R o Cmd+Shift+R)

### No puedo firmar documentos

**Problema**: Botón "Sign Document" deshabilitado

**Solución**:
1. Asegúrate de haber conectado una wallet
2. Verifica que hayas subido un archivo (drag & drop o click)
3. Revisa la consola del navegador para errores

### El drag & drop no funciona

**Problema**: No puedo arrastrar archivos

**Solución**:
1. Verifica que estés usando un navegador moderno (Chrome, Firefox, Edge)
2. Asegúrate de arrastrar sobre la zona delimitada con borde punteado
3. Intenta hacer click en la zona para usar el selector tradicional

### El tema no cambia

**Problema**: El toggle de tema no funciona

**Solución**:
1. Borra el localStorage del navegador (F12 > Application > Local Storage)
2. Haz hard refresh (Ctrl+Shift+R)
3. Verifica que JavaScript esté habilitado

### Los filtros no muestran resultados

**Problema**: No aparecen documentos con filtros aplicados

**Solución**:
1. Click en "✕ Limpiar" para resetear todos los filtros
2. Verifica que las fechas estén en el rango correcto
3. Comprueba que la dirección del firmante sea válida (0x...)

---

## 📚 Recursos Adicionales

- [Documentación de Solidity](https://docs.soliditylang.org/)
- [Foundry Book](https://book.getfoundry.sh/)
- [Ethers.js v6 Docs](https://docs.ethers.org/v6/)
- [Next.js Documentation](https://nextjs.org/docs)
- [React Context API](https://react.dev/reference/react/useContext)

---

## 👨‍💻 Autor

**Fernando Lara**  
Curso: Desarrollo de dApps con Ethereum  
Última actualización: Diciembre 2025

---

## 📄 Licencia

MIT License - Ver archivo LICENSE para más detalles

---

## 🎉 ¡Contribuye!

Si encuentras bugs o quieres agregar features:
1. Fork el proyecto
2. Crea una rama (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -m 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

---

**¿Preguntas?** Abre un issue en el repositorio o contacta al instructor.


### `verifyDocument()`
Verifica si un documento es auténtico.

**Retorna**: `true` si el hash, firma y firmante coinciden

### `getDocumentInfo()`
Obtiene toda la información de un documento almacenado.

**Retorna**: Struct con hash, timestamp, signer y signature

### `isDocumentStored()`
Verifica si un hash existe en el registro.

**Retorna**: `true` si el documento existe

### `getDocumentCount()`
Retorna el número total de documentos almacenados.

### `getDocumentHashByIndex()`
Obtiene el hash de un documento por su índice (para iterar).

---

## 🎨 Componentes del Frontend

### `WalletSelector`
Permite conectar y cambiar entre 10 wallets de Anvil.
- Muestra la dirección completa de la wallet activa
- Permite copiar la dirección al portapapeles
- Botón para desconectar

### `FileUploader`
Maneja la subida de archivos con **drag & drop**.
- ✨ **Nuevo**: Zona de arrastrar y soltar archivos
- Acepta cualquier tipo de archivo
- Calcula el hash keccak256
- Animaciones visuales durante el procesamiento
- Feedback visual al completar la carga

### `DocumentSigner`
Gestiona la firma y almacenamiento en blockchain.
- Muestra información del firmante y contrato
- Firma el hash del documento
- Envía la transacción a la blockchain
- Muestra el transaction hash
- Animaciones de transición suaves

### `DocumentVerifier`
Verifica la autenticidad de documentos.
- ✨ **Nuevo**: Soporte para drag & drop
- Calcula el hash del archivo subido
- Consulta la blockchain
- Compara firmante y firma
- Muestra resultado visual (✅ o ❌)
- Animaciones de resultado

### `DocumentHistory`
Muestra el historial de documentos almacenados con filtros avanzados.
- ✨ **Nuevo**: Sistema de filtros completo:
  - Filtro por dirección del firmante
  - Filtro por rango de fechas (desde/hasta)
  - Ordenamiento (más recientes/antiguos)
- ✨ **Nuevo**: Exportación a CSV
- Lista todos los documentos
- Registros expandibles para ver detalles
- Scroll automático al tope
- Botón flotante para cerrar todos
- Indicadores visuales de filtros activos

### `ThemeToggle`
Toggle para cambiar entre modo claro y oscuro.
- ✨ **Nuevo**: Soporte completo de temas
- Guarda preferencia en localStorage
- Transiciones suaves entre temas
- Iconos animados (☀️/🌙)
- Detección automática de preferencia del sistema

---

## 🔐 Seguridad

### ✅ Buenas Prácticas Implementadas

- **Optimización de gas**: Sin campos redundantes en el contrato
- **Validaciones**: Hash no puede ser 0x0, firmante no puede ser 0x0
- **Modifiers**: Previenen duplicados y acceso a docs inexistentes
- **Eventos**: Cada acción emite eventos auditables
- **Tests completos**: 30 tests cubren casos normales, edge cases, IPFS y fileName
- **Validación de firmante**: Verifica que la firma corresponda a la wallet activa
- **Toast notifications**: Feedback claro sin bloquear la interfaz
- **Preservación de metadata**: Campo fileName mantiene extensión original

### ⚠️ Consideraciones de Seguridad

- Este proyecto es **solo para desarrollo/educación**
- Las claves privadas están en código (NUNCA hacer esto en producción)
- No hay autenticación adicional (cualquiera puede almacenar docs)
- En producción necesitarías:
  - Sistema de permisos
  - Rate limiting
  - Validación adicional de firmantes
  - Deploy en testnets/mainnet
- **Private Keys**: Nunca commitees `.env.local` ni expongas claves en código público.

## 📂 Estructura del Proyecto

```
documentSignStorageFLG/
├── contracts/
│   ├── src/
│   │   └── DocumentRegistry.sol
│   ├── test/
│   │   └── DocumentRegistry.t.sol
│   ├── script/
│   │   └── Deploy.s.sol
│   └── foundry.toml
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx
│   │   │   └── layout.tsx
│   │   ├── components/
│   │   │   ├── FileUploader.tsx
│   │   │   ├── DocumentSigner.tsx
│   │   │   ├── DocumentVerifier.tsx
│   │   │   └── DocumentHistory.tsx
│   │   ├── contexts/
│   │   │   └── MetaMaskContext.tsx
│   │   ├── hooks/
│   │   │   └── useContract.ts
│   │   └── constants/
│   │       └── contracts.ts
│   ├── scripts/
│   │   └── dev-remote.sh
│   ├── package.json
│   └── .env.local
└── README.md
```

## 🛠️ Troubleshooting

### npm no se reconoce en zsh
- Ejecuta con bash: `bash ./scripts/dev-remote.sh`
- O cambia shell por defecto: `chsh -s /bin/bash`

### Error "Address already in use"
- Puerto 8545 ocupado: `pkill anvil` y reinicia
- Puerto 3000 ocupado: `npm run dev -- --port 3001`

### Contrato no responde
- Verifica Anvil corriendo: `curl -X POST -H "Content-Type: application/json" --data '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' http://localhost:8545`
- Verifica dirección en `.env.local` coincide con la desplegada

### IPFS no conecta
- Verifica daemon corriendo: `ipfs id`
- Inicia IPFS: `bash scripts/start-ipfs.sh`
- Verifica API: `curl http://127.0.0.1:5001/api/v0/version`
- Verifica gateway: `curl http://127.0.0.1:8080/ipfs/bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi`

### Toast notifications no aparecen
- Verifica que `react-hot-toast` está instalado: `npm list react-hot-toast`
- Revisa consola del navegador para errores
- Asegúrate de que `<Toaster />` está en layout.tsx

### Responsive no funciona en móvil
- Limpia caché del navegador
- Verifica viewport meta tag en layout.tsx
- Usa Chrome DevTools en modo responsive (F12 → Toggle device toolbar)

## 📝 Licencia

MIT

## 👨‍💻 Autor

Fernando Lara - Desarrollo de dApps con Ethereum
