// SPDX-License-Identifier: MIT
pragma solidity ^0.8.13;

import {Test, console} from "forge-std/Test.sol";
import {DocumentRegistry} from "../src/DocumentRegistry.sol";

contract DocumentRegistryTest is Test {
    DocumentRegistry public registry;

    address user = address(0xBEEF);

    function setUp() public {
        registry = new DocumentRegistry();
    }

    function _store(bytes32 hash, address signer, bytes memory signature) internal {
        registry.storeDocumentHash(hash, block.timestamp, signature, signer, "", "");
    }

    function _storeWithIPFS(bytes32 hash, address signer, bytes memory signature, string memory ipfsCID) internal {
        registry.storeDocumentHash(hash, block.timestamp, signature, signer, ipfsCID, "document.pdf");
    }
    
    function _storeWithIPFSAndFileName(bytes32 hash, address signer, bytes memory signature, string memory ipfsCID, string memory fileName) internal {
        registry.storeDocumentHash(hash, block.timestamp, signature, signer, ipfsCID, fileName);
    }

    function test_StoreDocument_Succeeds() public {
        bytes32 hash = keccak256("doc A");
        bytes memory signature = hex"a1b2";
        _store(hash, user, signature);

        assertTrue(registry.isDocumentStored(hash));
        DocumentRegistry.Document memory doc = registry.getDocumentInfo(hash);
        assertEq(doc.hash, hash);
        assertEq(doc.signer, user);
        assertEq(doc.signature, signature);
        assertGt(doc.timestamp, 0);
    }

    function test_RevertOn_Duplicate() public {
        bytes32 hash = keccak256("duplicate");
        bytes memory signature = hex"";
        _store(hash, user, signature);
        vm.expectRevert(DocumentRegistry.DocumentAlreadyExists.selector);
        _store(hash, user, signature);
    }

    function test_VerifyDocument_Valid() public {
        bytes32 hash = keccak256("verify ok");
        bytes memory signature = hex"deadbeef";
        _store(hash, user, signature);
        bool ok = registry.verifyDocument(hash, user, signature);
        assertTrue(ok);
    }

    function test_VerifyDocument_InvalidSigner() public {
        bytes32 hash = keccak256("verify signer mismatch");
        bytes memory signature = hex"aa";
        _store(hash, user, signature);
        bool ok = registry.verifyDocument(hash, address(0xCAFE), signature);
        assertFalse(ok);
    }

    function test_VerifyDocument_InvalidSignature() public {
        bytes32 hash = keccak256("verify sig mismatch");
        bytes memory signature = hex"aa";
        _store(hash, user, signature);
        bool ok = registry.verifyDocument(hash, user, hex"bb");
        assertFalse(ok);
    }

    function test_GetDocumentCount_And_Indexing() public {
        bytes32 h1 = keccak256("1");
        bytes32 h2 = keccak256("2");
        _store(h1, user, hex"01");
        _store(h2, user, hex"02");
        uint256 count = registry.getDocumentCount();
        assertEq(count, 2);
        assertEq(registry.getDocumentHashByIndex(0), h1);
        assertEq(registry.getDocumentHashByIndex(1), h2);
    }

    function test_RevertOn_InfoOfNonExisting() public {
        bytes32 hash = keccak256("missing");
        vm.expectRevert(DocumentRegistry.DocumentDoesNotExist.selector);
        registry.getDocumentInfo(hash);
    }

    function test_GetDocumentSignature() public {
        bytes32 hash = keccak256("signature test");
        bytes memory signature = hex"1234567890abcdef";
        _store(hash, user, signature);
        bytes memory retrievedSig = registry.getDocumentSignature(hash);
        assertEq(keccak256(retrievedSig), keccak256(signature));
    }

    function test_RevertOn_GetSignatureOfNonExisting() public {
        bytes32 hash = keccak256("no signature");
        vm.expectRevert(DocumentRegistry.DocumentDoesNotExist.selector);
        registry.getDocumentSignature(hash);
    }

    function test_EventDocumentStored() public {
        bytes32 hash = keccak256("event test");
        bytes memory signature = hex"aabbcc";
        uint256 timestamp = block.timestamp;
        
        vm.expectEmit(true, true, false, true);
        emit DocumentRegistry.DocumentStored(hash, user, timestamp, signature, "", "");
        _store(hash, user, signature);
    }

    function test_StoreDocumentWithIPFS() public {
        bytes32 hash = keccak256("doc with IPFS");
        bytes memory signature = hex"cafe";
        string memory ipfsCID = "QmXyZ123abcDEF";
        
        _storeWithIPFS(hash, user, signature, ipfsCID);
        
        DocumentRegistry.Document memory doc = registry.getDocumentInfo(hash);
        assertEq(doc.ipfsCID, ipfsCID);
    }

    // ========== CASOS EDGE ==========

    function test_Edge_EmptySignature() public {
        bytes32 hash = keccak256("empty sig");
        bytes memory emptySignature = "";
        _store(hash, user, emptySignature);
        assertTrue(registry.isDocumentStored(hash));
        DocumentRegistry.Document memory doc = registry.getDocumentInfo(hash);
        assertEq(doc.signature.length, 0);
    }

    function test_Edge_ZeroHash_Reverts() public {
        bytes32 zeroHash = bytes32(0);
        bytes memory signature = hex"1234";
        vm.expectRevert(DocumentRegistry.InvalidHash.selector);
        _store(zeroHash, user, signature);
    }

    function test_Edge_LargeSignature() public {
        bytes32 hash = keccak256("large sig");
        bytes memory largeSignature = new bytes(1000);
        for (uint i = 0; i < 1000; i++) {
            largeSignature[i] = bytes1(uint8(i % 256));
        }
        _store(hash, user, largeSignature);
        DocumentRegistry.Document memory doc = registry.getDocumentInfo(hash);
        assertEq(doc.signature.length, 1000);
    }

    function test_Edge_MaxUintTimestamp() public {
        bytes32 hash = keccak256("max timestamp");
        bytes memory signature = hex"ff";
        registry.storeDocumentHash(hash, type(uint256).max, signature, user, "", "");
        DocumentRegistry.Document memory doc = registry.getDocumentInfo(hash);
        assertEq(doc.timestamp, type(uint256).max);
    }

    function test_Edge_MultipleDocumentsSameSigner() public {
        bytes32 h1 = keccak256("doc1");
        bytes32 h2 = keccak256("doc2");
        bytes32 h3 = keccak256("doc3");
        
        _store(h1, user, hex"01");
        _store(h2, user, hex"02");
        _store(h3, user, hex"03");
        
        assertEq(registry.getDocumentCount(), 3);
        assertTrue(registry.isDocumentStored(h1));
        assertTrue(registry.isDocumentStored(h2));
        assertTrue(registry.isDocumentStored(h3));
    }

    function test_Edge_GetDocumentHashByIndex_OutOfBounds() public {
        _store(keccak256("one"), user, hex"01");
        vm.expectRevert();
        registry.getDocumentHashByIndex(1); // Solo existe índice 0
    }

    function test_Edge_VerifyNonExistentDocument_Reverts() public {
        bytes32 hash = keccak256("does not exist");
        vm.expectRevert(DocumentRegistry.DocumentDoesNotExist.selector);
        registry.verifyDocument(hash, user, hex"1234");
    }

    function test_Edge_DifferentSignersCanStoreSameContent() public {
        bytes32 sameHash = keccak256("same content");
        address signer1 = address(0x1111);
        address signer2 = address(0x2222);
        
        // Primer firmante almacena
        _store(sameHash, signer1, hex"aa11");
        
        // Segundo firmante NO puede almacenar el mismo hash (documento duplicado)
        vm.expectRevert(DocumentRegistry.DocumentAlreadyExists.selector);
        _store(sameHash, signer2, hex"bb22");
    }

    function test_Edge_IsDocumentStoredReturnsFalseForNonExistent() public {
        bytes32 hash = keccak256("never stored");
        assertFalse(registry.isDocumentStored(hash));
    }

    function test_Edge_VeryLongDocumentHash() public {
        // bytes32 es siempre 32 bytes, pero probamos con el valor máximo
        bytes32 maxHash = bytes32(type(uint256).max);
        _store(maxHash, user, hex"ff");
        assertTrue(registry.isDocumentStored(maxHash));
    }

    function test_Edge_ZeroAddressSigner_Reverts() public {
        bytes32 hash = keccak256("zero address");
        vm.expectRevert(DocumentRegistry.InvalidSigner.selector);
        _store(hash, address(0), hex"1234");
    }

    function test_Edge_IdenticalSignaturesDifferentHashes() public {
        bytes32 hash1 = keccak256("doc1");
        bytes32 hash2 = keccak256("doc2");
        bytes memory sameSig = hex"aabbccdd";
        
        _store(hash1, user, sameSig);
        _store(hash2, user, sameSig);
        
        // Ambos documentos deben existir independientemente
        assertTrue(registry.isDocumentStored(hash1));
        assertTrue(registry.isDocumentStored(hash2));
    }

    function test_Edge_MinimumTimestamp() public {
        bytes32 hash = keccak256("min timestamp");
        registry.storeDocumentHash(hash, 0, hex"aa", user, "", "");
        DocumentRegistry.Document memory doc = registry.getDocumentInfo(hash);
        assertEq(doc.timestamp, 0);
    }

    function test_Edge_StoreAndVerifyWithRealEthereumSignature() public {
        bytes32 hash = keccak256("real eth sig");
        // Firma Ethereum típica es 65 bytes (r + s + v)
        bytes memory ethSignature = new bytes(65);
        for (uint i = 0; i < 65; i++) {
            ethSignature[i] = bytes1(uint8(i));
        }
        
        _store(hash, user, ethSignature);
        assertTrue(registry.verifyDocument(hash, user, ethSignature));
    }

    function test_FileName_StoresCorrectly() public {
        bytes32 hash = keccak256("file with name");
        bytes memory signature = hex"abcd";
        string memory fileName = "contract.pdf";
        _storeWithIPFSAndFileName(hash, user, signature, "QmTest123", fileName);
        
        DocumentRegistry.Document memory doc = registry.getDocumentInfo(hash);
        assertEq(doc.fileName, fileName);
    }

    function test_FileName_PreservesExtension() public {
        bytes32 hash1 = keccak256("doc1");
        bytes32 hash2 = keccak256("doc2");
        bytes32 hash3 = keccak256("doc3");
        
        _storeWithIPFSAndFileName(hash1, user, hex"01", "CID1", "document.pdf");
        _storeWithIPFSAndFileName(hash2, user, hex"02", "CID2", "image.png");
        _storeWithIPFSAndFileName(hash3, user, hex"03", "CID3", "contract.docx");
        
        assertEq(registry.getDocumentInfo(hash1).fileName, "document.pdf");
        assertEq(registry.getDocumentInfo(hash2).fileName, "image.png");
        assertEq(registry.getDocumentInfo(hash3).fileName, "contract.docx");
    }

    function test_FileName_EmptyStringAllowed() public {
        bytes32 hash = keccak256("no filename");
        _store(hash, user, hex"0000");
        
        DocumentRegistry.Document memory doc = registry.getDocumentInfo(hash);
        assertEq(doc.fileName, "");
    }

    function test_FileName_LongFilename() public {
        bytes32 hash = keccak256("long name");
        string memory longName = "very_long_file_name_with_multiple_parts_and_extensions_testing_limits.tar.gz.backup.old.pdf";
        _storeWithIPFSAndFileName(hash, user, hex"ff", "QmLongCID", longName);
        
        DocumentRegistry.Document memory doc = registry.getDocumentInfo(hash);
        assertEq(doc.fileName, longName);
    }

    function test_IPFS_CIDAndFileNameTogether() public {
        bytes32 hash = keccak256("ipfs complete");
        string memory cid = "QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG";
        string memory fileName = "whitepaper.pdf";
        
        _storeWithIPFSAndFileName(hash, user, hex"1234", cid, fileName);
        
        DocumentRegistry.Document memory doc = registry.getDocumentInfo(hash);
        assertEq(doc.ipfsCID, cid);
        assertEq(doc.fileName, fileName);
    }
}
