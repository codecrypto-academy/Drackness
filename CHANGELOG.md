# Changelog

## [1.3.0] - 2024-12-16

### 📱 Mobile Improvements - Responsive Enhanced

**Nueva característica**: Optimización completa para dispositivos móviles.

#### ✨ Mobile Features
- ✅ **Header responsive**: Diseño adaptable con título ajustado (text-xl → text-3xl)
- ✅ **Layout flexible**: Header en columna en móvil, fila en desktop
- ✅ **Tabs deslizables**: Scroll horizontal con ocultación de scrollbar
- ✅ **Padding adaptativo**: Espaciado reducido en móvil (px-3 → px-6)
- ✅ **Botones optimizados**: Tamaños ajustados para touch (py-2 → py-3)
- ✅ **Cards responsive**: Padding adaptable (p-4 → p-6 → p-8)
- ✅ **FAB móvil**: Botón flotante reducido (3rem → 3.5rem en desktop)
- ✅ **Tooltip adaptativo**: Tamaño de fuente ajustado (0.7rem → 0.75rem)

#### 🎯 Breakpoints Utilizados
- **Mobile**: < 640px (sm)
- **Tablet**: 640px - 1024px
- **Desktop**: > 1024px

#### 🔧 CSS Utilities
- ✅ `.scrollbar-hide`: Oculta scrollbar en tabs
- ✅ Media queries para FAB y tooltip
- ✅ Clases Tailwind responsive (sm:, md:, lg:)

#### 📐 Componentes Mejorados
- ✅ **page.tsx**: Header, tabs, content areas
- ✅ **globals.css**: FAB, tooltip, scrollbar utilities
- ✅ Espaciado consistente con sistema de diseño

#### 🎨 UX Mobile
- ⚡ Touch targets mínimo 44x44px
- 👆 Botones fáciles de presionar
- 📏 Contenido legible sin zoom
- 🔄 Transiciones suaves entre breakpoints

---

## [1.2.0] - 2024-12-16

### 🎨 UX Improvements - Toast Notifications

**Nueva característica**: Sistema de notificaciones no intrusivas con react-hot-toast.

#### ✨ Toast Features
- ✅ **Notificaciones emergentes**: Reemplazados alerts bloqueantes por toasts
- ✅ **Tipos visuales**: Success (verde), Error (rojo), Loading (spinner)
- ✅ **Auto-dismiss**: Desaparecen automáticamente después de 2-5 segundos
- ✅ **Posición**: Esquina superior derecha
- ✅ **Tema oscuro**: Estilo consistente con la UI de la dApp
- ✅ **Iconos personalizados**: 📋 copiar, 📦 IPFS, ⛓️ blockchain, etc.

#### 🔔 Toast Integrations
- ✅ **DocumentSigner**: 
  - Firma generada ✍️
  - Documento almacenado ⛓️
  - Hash copiado automáticamente 📋
  - Dirección copiada 📋
  - Errores específicos:
    - Documento duplicado ⚠️
    - Hash inválido
    - Saldo insuficiente 💰
    - Transacción rechazada
- ✅ **DocumentHistory**:
  - Descarga desde IPFS (loading → success) 📥
  - Copiar al portapapeles 📋
  - Exportación CSV 📊
  - Error cargando historial
- ✅ **FileUploader**:
  - Subida a IPFS en progreso (loading)
  - Archivo subido exitosamente 📦
  - Error al procesar archivo
- ✅ **WalletSelector**:
  - Dirección copiada 📋
  - Error obteniendo balance
- ✅ **DocumentVerifier**:
  - Dirección copiada 📋

#### 📦 Dependencies
- ✅ Instalado `react-hot-toast@2.6.0`
- ✅ Configuración global en layout.tsx
- ✅ Estilos personalizados para tema oscuro

#### 🎯 Benefits
- ⚡ Mejor UX: No bloquea la interfaz
- 👁️ Menos intrusivo que alert()
- 📱 Responsive y mobile-friendly
- 🎨 Consistencia visual con el tema
- ⏱️ Feedback temporal automático

---

## [1.1.0] - 2024-12-16

### 🚀 IPFS Integration

**Nueva característica principal**: Almacenamiento descentralizado de archivos completos en IPFS.

#### 📦 IPFS Features
- ✅ **Integración IPFS Kubo**: Cliente local para almacenamiento descentralizado
- ✅ **Auto-upload**: Los archivos se suben automáticamente a IPFS al cargarlos
- ✅ **CID Storage**: El Content Identifier se guarda en la blockchain
- ✅ **Indicador de estado**: Muestra si IPFS está conectado o no
- ✅ **Descarga directa**: Recupera archivos desde el historial
- ✅ **Gateway local**: Acceso HTTP en http://127.0.0.1:8080
- ✅ **Script automatizado**: `scripts/start-ipfs.sh` para iniciar daemon

#### 🔧 Smart Contract Updates
- ✅ Nuevo campo `ipfsCID` en struct Document
- ✅ Evento `DocumentStored` actualizado con parámetro CID
- ✅ Función `storeDocumentHash` acepta CID como parámetro
- ✅ 25 tests pasando (agregado test para IPFS)
- ✅ Re-desplegado en Anvil: `0x0B306BF915C4d645ff596e518fAf3F9669b97016`

#### 🎨 Frontend Enhancements
- ✅ Nueva utilidad `utils/ipfs.ts` con funciones:
  - `uploadToIPFS()`: Sube archivos
  - `downloadFromIPFS()`: Descarga archivos
  - `checkIPFSConnection()`: Verifica daemon
  - `getIPFSGatewayURL()`: Genera URLs del gateway
  - `downloadAndSaveIPFSFile()`: Descarga y guarda localmente
- ✅ FileUploader muestra indicador de estado IPFS
- ✅ DocumentSigner incluye CID en confirmación
- ✅ DocumentHistory muestra CID y botones de descarga
- ✅ CSV export incluye columna IPFS CID
- ✅ Variables de entorno para API y Gateway IPFS

#### 📚 Documentation
- ✅ README actualizado con instrucciones IPFS
- ✅ Script `start-ipfs.sh` con auto-configuración
- ✅ .env.example con variables IPFS
- ✅ Guía de uso actualizada

#### 🔄 Breaking Changes
- ⚠️ **Nueva dirección de contrato**: Requiere re-deploy
- ⚠️ **Nuevo ABI**: Actualizar `DocumentRegistry.abi.json`
- ⚠️ **Dependencia IPFS**: Requiere daemon corriendo para full funcionalidad

---

## [1.0.0] - 2024-12-16

### 🎉 Versión Inicial

Primera versión funcional completa de Document Registry dApp.

### ✨ Características Principales

#### Smart Contract
- ✅ Contrato DocumentRegistry.sol optimizado (~39% ahorro de gas)
- ✅ 24 tests pasando con cobertura completa
- ✅ Scripts de despliegue automatizados
- ✅ Funciones: store, verify, getInfo, isStored, count, getByIndex

#### Frontend
- ✅ Next.js 15 + TypeScript + Tailwind CSS
- ✅ Sistema de wallets integrado (sin MetaMask)
- ✅ 10 wallets Anvil derivadas desde mnemonic
- ✅ Context API para gestión de estado global
- ✅ Ethers.js v6 para interacción con blockchain

#### Componentes UI
- ✅ **FileUploader**: Drag & drop, cálculo hash SHA-256
- ✅ **DocumentSigner**: Firma digital con alertas de confirmación
- ✅ **DocumentVerifier**: Verificación con drag & drop
- ✅ **DocumentHistory**: Filtros avanzados, exportación CSV
- ✅ **WalletSelector**: 10 wallets con balance en tiempo real

#### Temas y Animaciones
- ✅ Dark Mode (violeta/índigo)
- ✅ Cyber Mode (cyan/slate)
- ✅ Transiciones tipo libro entre tabs
- ✅ Fondo animado con blockchain en movimiento
- ✅ Animaciones bounce y glow

#### Filtros y Búsqueda
- ✅ Filtro por firmante (contains)
- ✅ Filtro por rango de fechas (desde/hasta)
- ✅ Ordenamiento ascendente/descendente
- ✅ Exportación a CSV
- ✅ Vista expandible de registros

### 📚 Documentación
- ✅ README.md completo con guía de uso
- ✅ INSTALACION.md paso a paso
- ✅ TAREA PARA ESTUDIANTE.md detallada
- ✅ Comentarios en código
- ✅ .env.example documentado

### 🔧 Configuración
- ✅ .gitignore configurado correctamente
- ✅ TypeScript strict mode
- ✅ ESLint configurado
- ✅ Scripts npm para desarrollo

### 🐛 Correcciones
- ✅ Clipboard API con fallback para navegadores
- ✅ npm no encontrado → usar bash con NVM
- ✅ Optimización de gas en contrato
- ✅ Wallet selector compacto

### 📦 Tamaño del Proyecto
- Código fuente: ~120 KB
- node_modules: ignorado
- Dependencias de Foundry: ignoradas
- Total en git: ~120 KB

---

## Próximas Mejoras Sugeridas

1. **ENS**: Nombres legibles para direcciones
2. **Subgraph**: Indexación de eventos
3. **PWA**: Soporte offline
4. **Tests E2E**: Cypress/Playwright
5. **Testnets**: Despliegue en Sepolia
6. **Multi-idioma**: i18n
7. **Analytics**: Métricas de uso
8. **Mobile**: Responsive mejorado
9. **Firma batch**: Firmar múltiples documentos
10. **Búsqueda avanzada**: Por hash, fecha, etc.
