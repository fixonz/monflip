# 🪙 MonFlip - Quick Start Guide

Get your coinflip game running in minutes!

## 🚀 Quick Setup (5 minutes)

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Set Up Environment
Create a `.env` file in the root directory:
```env
PRIVATE_KEY=your_wallet_private_key_here
NEXT_PUBLIC_PRIVY_APP_ID=your_privy_app_id_here
NEXT_PUBLIC_COINFLIP_CONTRACT_ADDRESS=
```

**Get Privy App ID:**
1. Go to https://dashboard.privy.io/
2. Create a new app
3. Go to Settings → Global wallet
4. Enable "Monad Games ID" (use Cross App ID: `cmd8euall0037le0my79qpz42`)
5. Copy your App ID

### Step 3: Deploy Smart Contract
```bash
# Compile contract
npm run compile

# Deploy to Monad Testnet using official Hardhat Ignition
npm run deploy
```

Copy the deployed contract address and add it to `.env`:
```env
NEXT_PUBLIC_COINFLIP_CONTRACT_ADDRESS=0x...
```

### Step 4: Run the App
```bash
npm run dev
```

Visit http://localhost:3000 and start playing! 🎮

## 📝 Key Features

✅ **Smart Contract Game**
- Max 0.1 MONAD per spin
- 50/50 odds (double or nothing)
- On-chain randomness
- Transparent game history

✅ **Retro UI**
- Early 2000s MonadClip aesthetic
- Animated coin flips
- Real-time stats

✅ **Web3 Integration**
- Privy authentication
- Monad Games ID support
- Seamless wallet connection
- Monad Testnet (EVM-compatible, 10,000 TPS)

## 🎮 How to Play

1. **Connect Wallet** - Sign in with Monad Games ID or wallet
2. **Choose Side** - Pick HEADS or TAILS
3. **Set Bet** - Enter amount (0.01 - 0.1 MONAD)
4. **Flip!** - Click "FLIP COIN" and confirm transaction
5. **Win/Lose** - Check results in game history

## 🔧 Useful Commands

```bash
# Development
npm run dev          # Start dev server
npm run build        # Build for production
npm run lint         # Run linter

# Smart Contracts
npm run compile      # Compile contracts
npm run deploy       # Deploy to Monad Testnet
npm run fund         # Fund contract with more MONAD
```

## 📚 Project Structure

```
monflip/
├── app/                    # Next.js app router
│   ├── layout.tsx         # Root layout with providers
│   ├── page.tsx           # Home page
│   └── globals.css        # Global styles + animations
├── components/            # React components
│   ├── RetroLayout.tsx   # Retro-styled layout
│   ├── CoinFlipGame.tsx  # Main game component
│   └── GameHistory.tsx   # Player game history
├── contracts/            # Smart contracts
│   └── CoinFlip.sol     # Main coinflip contract
├── lib/                 # Utilities
│   ├── wagmi.ts        # Wagmi configuration
│   └── abi.ts          # Contract ABI
├── scripts/            # Deployment scripts
│   ├── deploy.ts      # Deploy contract
│   └── fund-contract.ts # Fund contract
└── public/            # Static assets
    ├── coin-heads.svg
    └── coin-tails.svg
```

## 🐛 Troubleshooting

**Transaction Fails:**
- Ensure you have enough MONAD for gas
- Check bet amount is between 0.01 and 0.1
- Verify contract has sufficient funds

**Contract Needs Funds:**
```bash
npm run fund
```

**Privy Issues:**
- Verify App ID in `.env`
- Check Monad Games ID is enabled
- Ensure Cross App ID is correct

## 🎨 Customization

Want to customize the game?

- **UI Colors**: Edit `tailwind.config.ts`
- **Game Rules**: Modify `contracts/CoinFlip.sol`
- **Animations**: Update `app/globals.css`
- **Max Bet**: Change `MAX_BET` in contract and redeploy

## 📖 Documentation

- [Full Deployment Guide](./DEPLOYMENT.md)
- [README](./README.md)

## 🎉 You're Ready!

Your coinflip game is now live on Monad Testnet. Share it with friends and start flipping! 🪙

