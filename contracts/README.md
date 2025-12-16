# Contratos Inteligentes - DocumentRegistry

## Foundry

**Foundry es un conjunto de herramientas rápido, portátil y modular para el desarrollo de aplicaciones Ethereum escrito en Rust.**

Foundry consiste en:

- **Forge**: Framework de testing para Ethereum (similar a Truffle, Hardhat y DappTools).
- **Cast**: Herramienta multifunción para interactuar con contratos inteligentes EVM, enviar transacciones y obtener datos de la cadena.
- **Anvil**: Nodo Ethereum local, similar a Ganache, Hardhat Network.
- **Chisel**: REPL de Solidity rápido y detallado.

## Documentación

https://book.getfoundry.sh/

## Uso

### Compilar

```shell
forge build
```

### Probar

```shell
forge test
```

### Cobertura de Tests

```shell
forge coverage
```

### Formatear Código

```shell
forge fmt
```

### Instantáneas de Gas

```shell
forge snapshot
```

### Anvil (Nodo Local)

```shell
anvil
```

### Desplegar

```shell
forge script script/Deploy.s.sol --rpc-url <tu_rpc_url> --private-key <tu_private_key> --broadcast
```

### Cast (Herramienta de Línea de Comandos)

```shell
cast <subcomando>
```

### Ayuda

```shell
forge --help
anvil --help
cast --help
```

## Estructura del Proyecto

```
contracts/
├── src/
│   └── DocumentRegistry.sol     # Contrato principal
├── test/
│   └── DocumentRegistry.t.sol   # Tests
├── script/
│   └── Deploy.s.sol             # Script de despliegue
└── foundry.toml                 # Configuración de Foundry
```

## Contrato DocumentRegistry

Permite almacenar y verificar documentos en blockchain mediante hashes criptográficos.

### Funciones Principales

- `storeDocumentHash`: Almacena hash, timestamp, firma y dirección del firmante
- `verifyDocument`: Verifica la autenticidad de una firma
- `getDocumentInfo`: Obtiene información completa de un documento
- `isDocumentStored`: Comprueba si un hash está almacenado
- `getDocumentCount`: Retorna el número total de documentos
- `getDocumentHashByIndex`: Obtiene el hash por índice
