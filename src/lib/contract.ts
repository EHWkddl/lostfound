export const CONTRACT_ADDRESS = (process.env.NEXT_PUBLIC_CONTRACT_ADDRESS ??
  '0x0000000000000000000000000000000000000000') as `0x${string}`

export const CONTRACT_ABI = [
  { inputs: [], stateMutability: 'nonpayable', type: 'constructor' },
  { inputs: [], name: 'InvalidStatus', type: 'error' },
  { inputs: [], name: 'ItemExists', type: 'error' },
  { inputs: [], name: 'ItemNotFound', type: 'error' },
  { inputs: [], name: 'NotAdmin', type: 'error' },
  {
    anonymous: false,
    inputs: [
      { indexed: false, internalType: 'string', name: 'itemId', type: 'string' },
      { indexed: false, internalType: 'string', name: 'metadataURI', type: 'string' },
      { indexed: true, internalType: 'address', name: 'registrant', type: 'address' },
      { indexed: false, internalType: 'uint256', name: 'timestamp', type: 'uint256' },
    ],
    name: 'ItemRegistered',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: false, internalType: 'string', name: 'itemId', type: 'string' },
      { indexed: true, internalType: 'address', name: 'returnedTo', type: 'address' },
      { indexed: false, internalType: 'uint256', name: 'timestamp', type: 'uint256' },
    ],
    name: 'ItemReturned',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: false, internalType: 'string', name: 'itemId', type: 'string' },
      { indexed: false, internalType: 'string', name: 'requestHash', type: 'string' },
      { indexed: true, internalType: 'address', name: 'requester', type: 'address' },
      { indexed: false, internalType: 'uint256', name: 'timestamp', type: 'uint256' },
    ],
    name: 'OwnershipRequested',
    type: 'event',
  },
  {
    inputs: [],
    name: 'admin',
    outputs: [{ internalType: 'address', name: '', type: 'address' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'string', name: 'itemId', type: 'string' }],
    name: 'getItem',
    outputs: [
      { internalType: 'string', name: 'metadataURI', type: 'string' },
      { internalType: 'address', name: 'registrant', type: 'address' },
      { internalType: 'uint256', name: 'registeredAt', type: 'uint256' },
      { internalType: 'uint8', name: 'status', type: 'uint8' },
      { internalType: 'address', name: 'returnedTo', type: 'address' },
      { internalType: 'bool', name: 'exists', type: 'bool' },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'string', name: 'itemId', type: 'string' },
      { internalType: 'string', name: 'metadataURI', type: 'string' },
    ],
    name: 'registerItem',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'string', name: 'itemId', type: 'string' },
      { internalType: 'string', name: 'requestHash', type: 'string' },
    ],
    name: 'requestOwnership',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'string', name: 'itemId', type: 'string' },
      { internalType: 'address', name: 'returnedTo', type: 'address' },
    ],
    name: 'returnItem',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
] as const
