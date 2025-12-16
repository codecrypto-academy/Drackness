export const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "0x0000000000000000000000000000000000000000";

export const CONTRACT_ABI = [
  {
    type: "function",
    name: "storeDocumentHash",
    inputs: [
      { name: "_hash", type: "bytes32", internalType: "bytes32" },
      { name: "_timestamp", type: "uint256", internalType: "uint256" },
      { name: "_signature", type: "bytes", internalType: "bytes" },
      { name: "_signer", type: "address", internalType: "address" }
    ],
    outputs: [],
    stateMutability: "nonpayable"
  },
  {
    type: "function",
    name: "verifyDocument",
    inputs: [
      { name: "_hash", type: "bytes32", internalType: "bytes32" },
      { name: "_signer", type: "address", internalType: "address" },
      { name: "_signature", type: "bytes", internalType: "bytes" }
    ],
    outputs: [{ name: "", type: "bool", internalType: "bool" }],
    stateMutability: "view"
  },
  {
    type: "function",
    name: "getDocumentInfo",
    inputs: [{ name: "_hash", type: "bytes32", internalType: "bytes32" }],
    outputs: [
      {
        components: [
          { name: "hash", type: "bytes32", internalType: "bytes32" },
          { name: "timestamp", type: "uint256", internalType: "uint256" },
          { name: "signer", type: "address", internalType: "address" },
          { name: "signature", type: "bytes", internalType: "bytes" }
        ],
        name: "",
        type: "tuple",
        internalType: "struct DocumentRegistry.Document"
      }
    ],
    stateMutability: "view"
  },
  {
    type: "function",
    name: "isDocumentStored",
    inputs: [{ name: "_hash", type: "bytes32", internalType: "bytes32" }],
    outputs: [{ name: "", type: "bool", internalType: "bool" }],
    stateMutability: "view"
  },
  {
    type: "function",
    name: "getDocumentCount",
    inputs: [],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view"
  },
  {
    type: "function",
    name: "getDocumentHashByIndex",
    inputs: [{ name: "_index", type: "uint256", internalType: "uint256" }],
    outputs: [{ name: "", type: "bytes32", internalType: "bytes32" }],
    stateMutability: "view"
  },
  {
    type: "function",
    name: "getDocumentSignature",
    inputs: [{ name: "_hash", type: "bytes32", internalType: "bytes32" }],
    outputs: [{ name: "", type: "bytes", internalType: "bytes" }],
    stateMutability: "view"
  },
  {
    type: "event",
    name: "DocumentStored",
    inputs: [
      { name: "hash", type: "bytes32", indexed: true, internalType: "bytes32" },
      { name: "signer", type: "address", indexed: true, internalType: "address" },
      { name: "timestamp", type: "uint256", indexed: false, internalType: "uint256" },
      { name: "signature", type: "bytes", indexed: false, internalType: "bytes" }
    ],
    anonymous: false
  },
  {
    type: "event",
    name: "DocumentVerified",
    inputs: [
      { name: "hash", type: "bytes32", indexed: true, internalType: "bytes32" },
      { name: "signer", type: "address", indexed: true, internalType: "address" },
      { name: "isValid", type: "bool", indexed: false, internalType: "bool" }
    ],
    anonymous: false
  },
  { type: "error", name: "DocumentAlreadyExists", inputs: [] },
  { type: "error", name: "DocumentDoesNotExist", inputs: [] },
  { type: "error", name: "InvalidHash", inputs: [] },
  { type: "error", name: "InvalidSigner", inputs: [] }
];
