# Changelog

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

1. **IPFS**: Almacenar archivos completos
2. **ENS**: Nombres legibles para direcciones
3. **Subgraph**: Indexación de eventos
4. **PWA**: Soporte offline
5. **Tests E2E**: Cypress/Playwright
6. **Testnets**: Despliegue en Sepolia
7. **Notificaciones**: Toast messages
8. **Multi-idioma**: i18n
9. **Analytics**: Métricas de uso
10. **Mobile**: Responsive mejorado
