# Frontend - Document Registry dApp

Este es un proyecto [Next.js](https://nextjs.org) creado con [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Comenzar

Primero, ejecuta el servidor de desarrollo:

```bash
npm run dev
# o
yarn dev
# o
pnpm dev
# o
bun dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador para ver el resultado.

Puedes comenzar a editar la página modificando `app/page.tsx`. La página se actualiza automáticamente mientras editas el archivo.

Este proyecto usa [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) para optimizar y cargar automáticamente [Geist](https://vercel.com/font), una nueva familia de fuentes de Vercel.

## Desarrollo Remoto

Para ejecutar el servidor en una red accesible desde otros dispositivos:

```bash
bash ./scripts/dev-remote.sh
```

Esto ejecutará el servidor en `0.0.0.0:3000`, accesible desde la red local.

## Configuración

Crea un archivo `.env.local` en la raíz del frontend:

```env
NEXT_PUBLIC_CONTRACT_ADDRESS=0x...
NEXT_PUBLIC_RPC_URL=http://192.168.50.214:8545
NEXT_PUBLIC_CHAIN_ID=31337
```

## Estructura del Proyecto

```
frontend/
├── src/
│   ├── app/
│   │   ├── page.tsx           # Página principal
│   │   ├── layout.tsx         # Layout global
│   │   └── globals.css        # Estilos globales
│   ├── components/
│   │   ├── FileUploader.tsx   # Carga de archivos
│   │   ├── DocumentSigner.tsx # Firma de documentos
│   │   ├── DocumentVerifier.tsx # Verificación
│   │   └── DocumentHistory.tsx  # Historial
│   ├── contexts/
│   │   └── MetaMaskContext.tsx # Contexto de wallet
│   ├── hooks/
│   │   └── useContract.ts     # Hook para interactuar con contrato
│   └── constants/
│       └── contracts.ts       # ABI y dirección del contrato
├── scripts/
│   └── dev-remote.sh         # Script para desarrollo remoto
├── package.json
└── .env.local               # Variables de entorno (no commitear)
```

## Características

- 📤 **Upload & Sign**: Sube y firma documentos con MetaMask
- ✓ **Verify**: Verifica la autenticidad de documentos
- 📚 **History**: Visualiza el historial de documentos registrados
- 🎨 **Diseño Moderno**: Animaciones, glassmorphism y UI reactiva
- 🔒 **MetaMask**: Integración completa con wallet del navegador

## Aprende Más

Para aprender más sobre Next.js, consulta los siguientes recursos:

- [Documentación de Next.js](https://nextjs.org/docs) - aprende sobre las características y API de Next.js.
- [Aprende Next.js](https://nextjs.org/learn) - un tutorial interactivo de Next.js.

Puedes consultar [el repositorio de Next.js en GitHub](https://github.com/vercel/next.js) - ¡tus comentarios y contribuciones son bienvenidos!

## Desplegar en Vercel

La forma más fácil de desplegar tu aplicación Next.js es usar la [Plataforma Vercel](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) de los creadores de Next.js.

Consulta nuestra [documentación de despliegue de Next.js](https://nextjs.org/docs/app/building-your-application/deploying) para más detalles.
