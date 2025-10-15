# MonFlip 🪙

A retro-styled coinflip game built on Monad Testnet with smart contracts!

## Features

- 🎮 Play coinflip with up to 0.1 MONAD per spin
- 🎨 Retro early 2000s aesthetic (MonadClip style)
- 🔐 Secure smart contract with on-chain randomness
- 👤 Monad Games ID integration
- 📊 Real-time game statistics
- ⚡ Built on Monad Testnet (10,000 TPS, 400ms blocks, 800ms finality)

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **Authentication**: Privy (Monad Games ID)
- **Web3**: wagmi, viem
- **Smart Contracts**: Solidity, Hardhat
- **Blockchain**: Monad Testnet

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

Create a `.env` file:

```env
# For deployment
PRIVATE_KEY=your_private_key_here

# For frontend
NEXT_PUBLIC_PRIVY_APP_ID=your_privy_app_id_here
NEXT_PUBLIC_COINFLIP_CONTRACT_ADDRESS=
```

### 3. Compile Smart Contracts

```bash
npm run compile
```

### 4. Deploy to Monad Testnet

Make sure you have:
- MONAD testnet tokens in your wallet
- Your private key in `.env`

```bash
npm run deploy
```

After deployment, copy the contract address to `.env` as `NEXT_PUBLIC_COINFLIP_CONTRACT_ADDRESS`.

### 5. Run Development Server

```bash
npm run dev
```

Visit `http://localhost:3000`

## Smart Contract

The `CoinFlip.sol` contract includes:

- ✅ Max bet limit (0.1 MONAD)
- ✅ On-chain pseudo-randomness
- ✅ 50/50 win/lose mechanism
- ✅ Game history tracking
- ✅ Owner withdrawal function
- ✅ Emergency pause functionality
- ✅ Reentrancy protection

## Game Rules

1. Choose HEADS or TAILS
2. Place your bet (0.01 - 0.1 MONAD)
3. Click FLIP COIN
4. If you guess correctly, win DOUBLE your bet!
5. If you guess wrong, better luck next time!

## Monad Games ID Integration

Players can sign in with their Monad Games ID for a seamless experience across the Monad ecosystem. Username display is integrated from the MonadClip API.

## Development

- Smart contracts: `contracts/CoinFlip.sol`
- Frontend: `app/` and `components/`
- Configuration: `lib/`

## License

MIT

