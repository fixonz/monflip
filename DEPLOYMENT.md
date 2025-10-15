# Deployment Guide

## Prerequisites

1. **Set Up MetaMask with Monad Testnet**
   - Open MetaMask
   - Add Custom Network:
     - Network Name: `Monad Testnet`
     - RPC URL: `https://testnet-rpc.monad.xyz/`
     - Chain ID: `10143`
     - Currency Symbol: `MONAD`
     - Block Explorer: `https://testnet.monad.xyz`

2. **Get Monad Testnet Tokens**
   - Visit the Monad Discord: https://discord.gg/monad
   - Ask for testnet MONAD in the faucet channel
   - Get at least 2 MONAD (1 for deployment, 1 for contract funding)
   
   **⚠️ NOTE:** Monad testnet is in early stages. If testnet tokens aren't available yet:
   - You can still prepare everything
   - Deploy once testnet tokens become available
   - Or wait for the official faucet to go live

3. **Set Up Privy**
   - Go to [Privy Dashboard](https://dashboard.privy.io/)
   - Create a new app
   - Enable Monad Games ID integration (Cross App ID: `cmd8euall0037le0my79qpz42`)
   - Copy your App ID

4. **Environment Variables**

Create a `.env` file:

```env
# Deployment (your MetaMask wallet private key - NEVER COMMIT THIS!)
PRIVATE_KEY=your_metamask_private_key_here

# Frontend
NEXT_PUBLIC_PRIVY_APP_ID=your_privy_app_id_here
NEXT_PUBLIC_COINFLIP_CONTRACT_ADDRESS=
```

**⚠️ IMPORTANT:** Your Monad Games ID embedded wallet from Privy cannot be used for deployment because it's managed by MonadClip. Use MetaMask instead.

## Step-by-Step Deployment

### 1. Install Dependencies

```bash
npm install
```

### 2. Compile Smart Contracts

```bash
npm run compile
```

This will compile the `CoinFlip.sol` contract.

### 3. Deploy to Monad Testnet

```bash
npm run deploy
```

Expected output:
```
Deploying CoinFlip contract to Monad Testnet...
CoinFlip deployed to: 0x...
Funding contract with 1 MONAD...
Contract funded successfully!

================================
Contract Address: 0x...
================================

Add this to your .env file:
NEXT_PUBLIC_COINFLIP_CONTRACT_ADDRESS=0x...
```

### 4. Update .env

Copy the contract address and add it to your `.env` file:

```env
NEXT_PUBLIC_COINFLIP_CONTRACT_ADDRESS=0x1234...
```

### 5. Run the Frontend

```bash
npm run dev
```

Visit `http://localhost:3000`

## Post-Deployment

### Fund the Contract

To add more funds to the contract for players to win:

```bash
npx hardhat run scripts/fund-contract.ts --network monadTestnet
```

### Verify Contract (Optional)

If Monad has a block explorer with verification:

```bash
npx hardhat verify --network monadTestnet DEPLOYED_CONTRACT_ADDRESS
```

## Testing

1. Connect your wallet
2. Sign in with Monad Games ID (or wallet)
3. Choose HEADS or TAILS
4. Enter bet amount (0.01 - 0.1 MONAD)
5. Click "FLIP COIN"
6. Wait for transaction confirmation
7. Check your game history!

## Troubleshooting

### "Contract has insufficient funds"
- Fund the contract using the fund-contract script
- Or send MONAD directly to the contract address

### "Transaction failed"
- Check you have enough MONAD for gas
- Ensure bet is between 0.01 and 0.1 MONAD
- Verify contract address is correct in .env

### "Privy not working"
- Double check your Privy App ID
- Ensure Monad Games ID is enabled in Privy dashboard
- Check Cross App ID is correct: `cmd8euall0037le0my79qpz42`

## Contract Functions

- `play(bool choice)` - Play the game (choice: true=heads, false=tails)
- `fundContract()` - Add funds to contract
- `getContractBalance()` - Check contract balance
- `getPlayerGames(address)` - Get player's game history
- `pause()` - Owner can pause contract
- `withdraw(uint256)` - Owner can withdraw funds

## Security Notes

- Never commit `.env` file
- Keep your private key secure
- This is a testnet deployment - do not use on mainnet without audit
- The randomness is pseudo-random (blockhash based) - suitable for testnet only

