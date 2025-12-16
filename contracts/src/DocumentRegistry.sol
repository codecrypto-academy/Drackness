// SPDX-License-Identifier: MIT
pragma solidity ^0.8.13;

/**
 * @title DocumentRegistry
 * @author CODECRYPTO
 * @notice Contrato para almacenar y verificar la autenticidad de documentos
 * @dev NO almacena el documento completo, solo su hash criptográfico, firma y metadatos
 * 
 * Características:
 * - Almacenamiento inmutable de hashes de documentos
 * - Validación de firmas digitales
 * - Historial completo de documentos almacenados
 * - Optimizado para ahorrar gas (sin campos redundantes)
 * 
 * Casos de uso:
 * - Verificación de autenticidad de documentos legales
 * - Prueba de existencia (proof of existence)
 * - Registro temporal de documentos
 * - Auditoría de firmas digitales
 */
contract DocumentRegistry {
    
    // ====================================
    // ESTRUCTURAS DE DATOS
    // ====================================
    
    /**
     * @dev Estructura que almacena la información de un documento
     * @param hash - Hash keccak256 del contenido del documento
     * @param timestamp - Momento Unix en que se firmó el documento
     * @param signer - Dirección Ethereum que firmó el documento
     * @param signature - Firma digital ECDSA del hash
     * @param ipfsCID - Content Identifier de IPFS donde se almacena el archivo completo
     * @param fileName - Nombre original del archivo (con extensión)
     * 
     * OPTIMIZACIÓN: No incluye campo 'exists' redundante
     * Usamos signer != address(0) para verificar existencia
     */
    struct Document {
        bytes32 hash;          // 32 bytes - Hash del documento
        uint256 timestamp;     // 32 bytes - Unix timestamp
        address signer;        // 20 bytes - Dirección del firmante
        bytes signature;       // Variable - Firma ECDSA (típicamente 65 bytes)
        string ipfsCID;        // Variable - IPFS Content ID (ej: QmXxx...)
        string fileName;       // Variable - Nombre del archivo (ej: contrato.pdf)
    }

    // ====================================
    // VARIABLES DE ESTADO
    // ====================================
    
    /**
     * @dev Mapping principal: hash => Document
     * Permite buscar documentos por su hash en O(1)
     */
    mapping(bytes32 => Document) public documents;
    
    /**
     * @dev Array de todos los hashes almacenados
     * Permite iterar sobre todos los documentos
     * Útil para mostrar historial completo en el frontend
     */
    bytes32[] public documentHashes;

    // ====================================
    // EVENTOS
    // ====================================
    
    /**
     * @dev Emitido cuando se almacena un nuevo documento
     * @param hash Hash del documento (indexado para búsqueda)
     * @param signer Dirección que firmó (indexado para filtrar por firmante)
     * @param timestamp Momento de la firma
     * @param signature Firma digital completa
     * @param ipfsCID Content ID de IPFS del archivo completo
     * @param fileName Nombre original del archivo
     */
    event DocumentStored(
        bytes32 indexed hash, 
        address indexed signer, 
        uint256 timestamp, 
        bytes signature,
        string ipfsCID,
        string fileName
    );
    
    /**
     * @dev Emitido cuando se verifica un documento
     * @param hash Hash del documento verificado
     * @param signer Dirección contra la que se verificó
     * @param isValid Resultado de la verificación
     */
    event DocumentVerified(
        bytes32 indexed hash, 
        address indexed signer, 
        bool isValid
    );

    // ====================================
    // ERRORES PERSONALIZADOS
    // ====================================
    
    /**
     * @dev Errores custom (más eficientes en gas que require con string)
     */
    error DocumentAlreadyExists();  // El hash ya está almacenado
    error DocumentDoesNotExist();   // El hash no existe en el registro
    error InvalidHash();            // Hash es bytes32(0)
    error InvalidSigner();          // Signer es address(0)

    // ====================================
    // MODIFIERS
    // ====================================
    
    /**
     * @dev Verifica que un documento NO exista antes de almacenarlo
     * @param _hash Hash del documento a verificar
     * 
     * OPTIMIZACIÓN: Usa signer != address(0) en lugar de un mapping separado
     */
    modifier documentNotExists(bytes32 _hash) {
        if (documents[_hash].signer != address(0))
            revert DocumentAlreadyExists();
        _;
    }

    /**
     * @dev Verifica que un documento SÍ exista antes de consultarlo
     * @param _hash Hash del documento a verificar
     */
    modifier documentExists(bytes32 _hash) {
        if (documents[_hash].signer == address(0))
            revert DocumentDoesNotExist();
        _;
    }

    // ====================================
    // FUNCIONES PÚBLICAS
    // ====================================
    
    /**
     * @notice Almacena el hash de un documento en la blockchain
     * @dev Solo permite almacenar cada hash UNA VEZ (inmutable)
     * @param _hash Hash keccak256 del contenido del documento
     * @param _timestamp Unix timestamp de cuándo se generó la firma
     * @param _signature Firma digital ECDSA del hash
     * @param _signer Dirección Ethereum que generó la firma
     * @param _ipfsCID Content Identifier de IPFS donde está el archivo completo
     * @param _fileName Nombre original del archivo con extensión
     * 
     * Validaciones:
     * - El hash no debe ser 0x0
     * - El signer no debe ser 0x0
     * - El hash no debe existir previamente (modifier)
     * 
     * Emite: DocumentStored
     */
    function storeDocumentHash(
        bytes32 _hash,
        uint256 _timestamp,
        bytes memory _signature,
        address _signer,
        string memory _ipfsCID,
        string memory _fileName
    ) external documentNotExists(_hash) {
        // Validar que el hash no sea cero
        if (_hash == bytes32(0)) revert InvalidHash();
        
        // Validar que el firmante no sea la dirección cero
        if (_signer == address(0)) revert InvalidSigner();

        // Crear el registro del documento
        documents[_hash] = Document({
            hash: _hash,
            timestamp: _timestamp,
            signer: _signer,
            signature: _signature,
            ipfsCID: _ipfsCID,
            fileName: _fileName
        });

        // Agregar hash al array para permitir iteración
        documentHashes.push(_hash);

        // Emitir evento para indexación off-chain
        emit DocumentStored(_hash, _signer, _timestamp, _signature, _ipfsCID, _fileName);
    }

    /**
     * @notice Verifica si un documento es auténtico
     * @dev Compara el firmante y la firma almacenados con los proporcionados
     * @param _hash Hash del documento a verificar
     * @param _signer Dirección del supuesto firmante
     * @param _signature Firma a verificar
     * @return bool True si coinciden firmante y firma, false en caso contrario
     * 
     * NOTA: Esta función NO valida la firma criptográficamente,
     * solo compara que coincidan con lo almacenado.
     * La validación criptográfica se hace en el frontend con ethers.js
     */
    function verifyDocument(
        bytes32 _hash,
        address _signer,
        bytes memory _signature
    ) external view documentExists(_hash) returns (bool) {
        Document memory doc = documents[_hash];
        
        // Verificar que el firmante y la firma coincidan
        bool isValid = doc.signer == _signer &&
            keccak256(doc.signature) == keccak256(_signature);
        
        return isValid;
    }

    /**
     * @notice Obtiene toda la información de un documento almacenado
     * @param _hash Hash del documento a consultar
     * @return Document Struct con toda la información del documento
     * 
     * Útil para mostrar detalles completos en el frontend
     */
    function getDocumentInfo(
        bytes32 _hash
    ) external view documentExists(_hash) returns (Document memory) {
        return documents[_hash];
    }

    /**
     * @notice Verifica si un hash está almacenado en el registro
     * @param _hash Hash del documento a verificar
     * @return bool True si el documento existe, false si no
     * 
     * OPTIMIZACIÓN: Usa signer != address(0) en lugar de un mapping separado
     * Ahorra ~20,000 gas por almacenamiento
     */
    function isDocumentStored(bytes32 _hash) external view returns (bool) {
        return documents[_hash].signer != address(0);
    }

    /**
     * @notice Obtiene el número total de documentos almacenados
     * @return uint256 Cantidad de documentos en el registro
     * 
     * Útil para:
     * - Mostrar estadísticas en el frontend
     * - Iterar sobre todos los documentos
     * - Validar índices antes de llamar a getDocumentHashByIndex
     */
    function getDocumentCount() external view returns (uint256) {
        return documentHashes.length;
    }

    /**
     * @notice Obtiene el hash de un documento por su índice
     * @dev Permite iterar sobre todos los documentos almacenados
     * @param _index Índice del documento (0 a getDocumentCount()-1)
     * @return bytes32 Hash del documento en esa posición
     * 
     * Ejemplo de uso en frontend:
     * const count = await contract.getDocumentCount();
     * for (let i = 0; i < count; i++) {
     *   const hash = await contract.getDocumentHashByIndex(i);
     *   const info = await contract.getDocumentInfo(hash);
     * }
     */
    function getDocumentHashByIndex(
        uint256 _index
    ) external view returns (bytes32) {
        require(_index < documentHashes.length, "Index out of bounds");
        return documentHashes[_index];
    }

    /**
     * @notice Obtiene solo la firma de un documento
     * @param _hash Hash del documento
     * @return bytes Firma digital almacenada
     * 
     * Útil cuando solo necesitas la firma sin toda la info del documento
     */
    function getDocumentSignature(
        bytes32 _hash
    ) external view documentExists(_hash) returns (bytes memory) {
        return documents[_hash].signature;
    }
}
