import { useEffect, useState } from 'react'
import {
  createPublicClient,
  createWalletClient,
  custom,
  http,
} from 'viem'
import { base } from 'viem/chains'
import './App.css'

const CONTRACT_ADDRESS = '0xA77d6dEe73D46D4FB6b37fb997152c2fc96A67c5'

const abi = [
  {
    type: 'function',
    name: 'createPost',
    stateMutability: 'nonpayable',
    inputs: [{ name: 'message', type: 'string' }],
    outputs: [],
  },
  {
    type: 'function',
    name: 'getPostCount',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'getPost',
    stateMutability: 'view',
    inputs: [{ name: 'index', type: 'uint256' }],
    outputs: [
      {
        type: 'tuple',
        components: [
          { name: 'author', type: 'address' },
          { name: 'message', type: 'string' },
          { name: 'timestamp', type: 'uint256' },
        ],
      },
    ],
  },
]

const RPC_URL = 'https://' + 'base-rpc.publicnode.com'

const publicClient = createPublicClient({
  chain: base,
  transport: http(RPC_URL),
})

function getWalletProvider() {
  if (!window.ethereum) return null

  if (window.ethereum.isRabby) return window.ethereum

  if (Array.isArray(window.ethereum.providers)) {
    const rabby = window.ethereum.providers.find((p) => p.isRabby)
    if (rabby) return rabby
  }

  return window.ethereum
}

function shorten(address) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`
}

function App() {
  const [account, setAccount] = useState('')
  const [posts, setPosts] = useState([])
  const [newPost, setNewPost] = useState('')
  const [status, setStatus] = useState('')
  const [txHash, setTxHash] = useState('')
  const [loading, setLoading] = useState(true)

  async function ensureBase(provider) {
    await provider.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: '0x2105' }],
    })
  }

  async function loadPosts(blockNumber) {
    try {
      setLoading(true)

      const readOptions = blockNumber ? { blockNumber } : {}

      const count = await publicClient.readContract({
        address: CONTRACT_ADDRESS,
        abi,
        functionName: 'getPostCount',
        ...readOptions,
      })

      const total = Number(count)
      const start = Math.max(0, total - 20)
      const loaded = []

      for (let i = total - 1; i >= start; i--) {
        const post = await publicClient.readContract({
          address: CONTRACT_ADDRESS,
          abi,
          functionName: 'getPost',
          args: [BigInt(i)],
          ...readOptions,
        })

        loaded.push({
          index: i,
          author: post.author,
          message: post.message,
          timestamp: Number(post.timestamp),
        })
      }

      setPosts(loaded)
    } catch (error) {
      console.error(error)
      setStatus('Could not load posts')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPosts()
  }, [])

  async function connectWallet() {
    try {
      const provider = getWalletProvider()

      if (!provider) {
        setStatus('No EVM wallet found')
        return
      }

      await ensureBase(provider)

      const walletClient = createWalletClient({
        chain: base,
        transport: custom(provider),
      })

      const [address] = await walletClient.requestAddresses()
      setAccount(address)
      setStatus('Wallet connected to Base Mainnet ✅')
    } catch (error) {
      console.error(error)
      setStatus(error?.message || 'Wallet connection failed')
    }
  }

  async function createPost() {
    try {
      if (!account) {
        setStatus('Connect wallet first')
        return
      }

      const text = newPost.trim()

      if (!text) {
        setStatus('Write a message first')
        return
      }

      if (new TextEncoder().encode(text).length > 280) {
        setStatus('Message must be 280 bytes or less')
        return
      }

      const provider = getWalletProvider()

      if (!provider) {
        setStatus('Wallet provider not found')
        return
      }

      await ensureBase(provider)

      setStatus('Simulating transaction...')
      setTxHash('')

      const { request } = await publicClient.simulateContract({
        account,
        address: CONTRACT_ADDRESS,
        abi,
        functionName: 'createPost',
        args: [text],
      })

      const walletClient = createWalletClient({
        account,
        chain: base,
        transport: custom(provider),
      })

      setStatus('Waiting for wallet confirmation...')

      const hash = await walletClient.writeContract(request)

      setTxHash(hash)
      setStatus('Transaction submitted to Base...')

      const receipt = await publicClient.waitForTransactionReceipt({ hash })

      if (receipt.status !== 'success') {
        throw new Error('Transaction reverted')
      }

      setNewPost('')

      // Yeni bloğun kesinleşmiş state'inden oku.
      await loadPosts(receipt.blockNumber)

      setStatus('Post published on Base Mainnet ✅')
    } catch (error) {
      console.error(error)
      setStatus(
        error?.shortMessage ||
        error?.details ||
        error?.message ||
        'Transaction failed'
      )
    }
  }

  return (
    <main className="app">
      <section className="card">
        <div className="badge">BASE MAINNET</div>

        <h1>Base Builder Board 🔵</h1>

        <p className="subtitle">
          Leave a permanent message on Base.
        </p>

        <button className="primary" onClick={connectWallet}>
          {account ? shorten(account) : 'Connect Wallet'}
        </button>

        {account && (
          <div className="editor">
            <textarea
              value={newPost}
              onChange={(e) => setNewPost(e.target.value)}
              placeholder="What are you building on Base?"
              maxLength={280}
            />

            <div className="editorFooter">
              <span>{newPost.length}/280</span>

              <button className="primary" onClick={createPost}>
                Publish Onchain
              </button>
            </div>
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

        <div className="feed">
          <h2>Latest posts</h2>

          {loading && <p>Loading Base posts...</p>}

          {!loading && posts.length === 0 && <p>No posts yet.</p>}

          {posts.map((post) => (
            <article className="post" key={post.index}>
              <div className="postHeader">
                <a
                  href={`https://basescan.org/address/${post.author}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {shorten(post.author)}
                </a>

                <span>
                  {new Date(post.timestamp * 1000).toLocaleString()}
                </span>
              </div>

              <p>{post.message}</p>
            </article>
          ))}
        </div>

        <div className="meta">
          <strong>Contract</strong>
          <br />

          <a
            href={`https://basescan.org/address/${CONTRACT_ADDRESS}`}
            target="_blank"
            rel="noreferrer"
          >
            {CONTRACT_ADDRESS}
          </a>

          <br /><br />

          Chain ID: 8453
        </div>
      </section>
    </main>
  )
}

export default App
