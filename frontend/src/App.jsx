import { useEffect, useState } from 'react'
import {
  createPublicClient,
  createWalletClient,
  custom,
  http,
} from 'viem'
import { base } from 'viem/chains'
import './App.css'

const CONTRACT_ADDRESS = '0x1442eb20696ba24D733Fbaa46D06fEEcC3C9B480'

const abi = [
  {
    type: 'function',
    name: 'message',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ type: 'string' }],
  },
  {
    type: 'function',
    name: 'owner',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ type: 'address' }],
  },
  {
    type: 'function',
    name: 'setMessage',
    stateMutability: 'nonpayable',
    inputs: [{ name: 'newMessage', type: 'string' }],
    outputs: [],
  },
]

const publicClient = createPublicClient({
  chain: base,
  transport: http('https://mainnet.base.org'),
})

function App() {
  const [message, setMessage] = useState('Loading from Base...')
  const [owner, setOwner] = useState('')
  const [account, setAccount] = useState('')
  const [newMessage, setNewMessage] = useState('')
  const [status, setStatus] = useState('')
  const [txHash, setTxHash] = useState('')

  async function refreshContract() {
    const [onchainMessage, contractOwner] = await Promise.all([
      publicClient.readContract({
        address: CONTRACT_ADDRESS,
        abi,
        functionName: 'message',
      }),
      publicClient.readContract({
        address: CONTRACT_ADDRESS,
        abi,
        functionName: 'owner',
      }),
    ])

    setMessage(onchainMessage)
    setOwner(contractOwner)
  }

  useEffect(() => {
    refreshContract()
  }, [])

  async function connectWallet() {
    try {
      if (!window.ethereum) {
        setStatus('No browser wallet found')
        return
      }

      const walletClient = createWalletClient({
        chain: base,
        transport: custom(window.ethereum),
      })

      const [address] = await walletClient.requestAddresses()
      setAccount(address)
      setStatus('Wallet connected')
    } catch (error) {
      console.error(error)
      setStatus('Wallet connection failed')
    }
  }

  async function updateMessage() {
    try {
      if (!account) {
        setStatus('Connect wallet first')
        return
      }

      if (account.toLowerCase() !== owner.toLowerCase()) {
        setStatus('Only the contract owner can update the message')
        return
      }

      if (!newMessage.trim()) {
        setStatus('Enter a message')
        return
      }

      setStatus('Waiting for wallet confirmation...')
      setTxHash('')

      const walletClient = createWalletClient({
        account,
        chain: base,
        transport: custom(window.ethereum),
      })

      const hash = await walletClient.writeContract({
        address: CONTRACT_ADDRESS,
        abi,
        functionName: 'setMessage',
        args: [newMessage],
      })

      setTxHash(hash)
      setStatus('Transaction submitted. Waiting for confirmation...')

      await publicClient.waitForTransactionReceipt({ hash })

      await refreshContract()

      setNewMessage('')
      setStatus('Message updated on Base Mainnet ✅')
    } catch (error) {
      console.error(error)
      setStatus('Transaction failed or was rejected')
    }
  }

  const isOwner =
    account &&
    owner &&
    account.toLowerCase() === owner.toLowerCase()

  return (
    <main className="app">
      <section className="card">
        <div className="badge">BASE MAINNET</div>

        <h1>My First Base App 🔵</h1>

        <div className="messageBox">
          <span>Onchain message</span>
          <h2>{message}</h2>
        </div>

        <button className="primary" onClick={connectWallet}>
          {account
            ? `${account.slice(0, 6)}...${account.slice(-4)}`
            : 'Connect Wallet'}
        </button>

        {account && (
          <p className="connection">
            {isOwner
              ? '✅ Connected as contract owner'
              : '⚠️ Connected wallet is not owner'}
          </p>
        )}

        {isOwner && (
          <div className="editor">
            <input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Write a new onchain message"
            />
            <button className="primary" onClick={updateMessage}>
              Update Onchain
            </button>
          </div>
        )}

        {status && <p className="status">{status}</p>}

        {txHash && (
          <a
            className="txLink"
            href={`https://basescan.org/tx/${txHash}`}
            target="_blank"
            rel="noreferrer"
          >
            View transaction on BaseScan ↗
          </a>
        )}

        <div className="meta">
          <p>
            <strong>Contract</strong><br />
            <a
              href={`https://basescan.org/address/${CONTRACT_ADDRESS}`}
              target="_blank"
              rel="noreferrer"
            >
              {CONTRACT_ADDRESS}
            </a>
          </p>

          <p>
            <strong>Owner</strong><br />
            {owner}
          </p>

          <p>
            <strong>Chain ID</strong><br />
            8453
          </p>
        </div>
      </section>
    </main>
  )
}

export default App
