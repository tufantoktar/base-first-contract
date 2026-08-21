# Base Builder Board 🔵

A simple onchain message board built on Base Mainnet.

Users can connect an EVM wallet and permanently publish short messages onchain. Published posts are read directly from the smart contract and displayed from newest to oldest.

## 🌐 Live App

https://base-first-app.vercel.app

## 🔵 Network

- Network: Base Mainnet
- Chain ID: 8453
- Contract: `0xA77d6dEe73D46D4FB6b37fb997152c2fc96A67c5`

## ✨ Features

- Connect an EVM wallet
- Automatically switch to Base Mainnet
- Publish messages permanently onchain
- Maximum message length: 280 characters
- Read posts without connecting a wallet
- Display the latest onchain posts
- Link transactions to BaseScan
- Responsive React frontend
- Deployed on Vercel

## 🏗 Architecture

```text
User
  ↓
React + Vite Frontend
  ↓
viem
  ↓
EVM Wallet
  ↓
Base Mainnet
  ↓
BaseBuilderBoard Smart Contract
  ↓
Onchain Posts
```

## 🛠 Tech Stack

### Smart Contract

- Solidity
- Foundry
- Forge
- Cast

### Frontend

- React
- Vite
- viem

### Blockchain

- Base Mainnet

### Deployment

- Vercel

## 📜 Smart Contract

The `BaseBuilderBoard` contract allows users to create public onchain posts.

Each post stores:

- Author wallet address
- Message
- Block timestamp

Main functions:

```solidity
createPost(string message)
getPostCount()
getPost(uint256 index)
```

## 🧪 Tests

Run:

```bash
forge test
```

Current test coverage includes:

- Creating posts
- Rejecting empty messages
- Accepting messages up to 280 characters
- Rejecting messages longer than 280 characters
- Post count verification
- Original BaseFirstContract ownership and message update tests

## 💻 Frontend Development

```bash
cd frontend
npm install
npm run dev
```

Production build:

```bash
npm run build
```

## 🚀 Deployment

The frontend is deployed on Vercel.

Live application:

https://base-first-app.vercel.app

Production deployment:

```bash
npx vercel --prod
```

## 🔎 Base Mainnet Contract

Contract address:

```text
0xA77d6dEe73D46D4FB6b37fb997152c2fc96A67c5
```

Chain ID:

```text
8453
```

Check the number of posts directly from Base Mainnet:

```bash
cast call 0xA77d6dEe73D46D4FB6b37fb997152c2fc96A67c5 \
  "getPostCount()(uint256)" \
  --rpc-url https://mainnet.base.org
```

## 🎯 Project Goal

Base Builder Board demonstrates a complete onchain development flow:

**Solidity → Foundry → Base Mainnet → Wallet → React/Vite → Vercel**

Messages published through the application are stored permanently on Base Mainnet.

## ✅ Verified Contract

BaseBuilderBoard is deployed and source-code verified on Base Mainnet.

- Network: Base Mainnet
- Chain ID: 8453
- Contract: `0xA77d6dEe73D46D4FB6b37fb997152c2fc96A67c5`
- Verification status: `exact_match`

### BaseScan

https://basescan.org/address/0xA77d6dEe73D46D4FB6b37fb997152c2fc96A67c5

### Sourcify

https://repo.sourcify.dev/8453/0xA77d6dEe73D46D4FB6b37fb997152c2fc96A67c5

The verified source code matches the bytecode deployed on Base Mainnet.

---

Built on Base 🔵
