import { NextRequest, NextResponse } from 'next/server';
import { createPublicClient, http, parseEther } from 'viem';
import { COINFLIP_ABI } from '@/lib/abi';

// Monad Testnet configuration
const monadTestnet = {
  id: 10143,
  name: "Monad Testnet",
  nativeCurrency: {
    decimals: 18,
    name: "Monad",
    symbol: "MONAD",
  },
  rpcUrls: {
    default: {
      http: ["https://testnet-rpc.monad.xyz"],
    },
  },
  blockExplorers: {
    default: {
      name: "Monad Explorer",
      url: "https://testnet.monad.xyz",
    },
  },
  testnet: true,
};

const contractAddress = process.env.NEXT_PUBLIC_COINFLIP_CONTRACT_ADDRESS as `0x${string}`;

export async function POST(request: NextRequest) {
  try {
    const { choice, betAmount } = await request.json();

    if (!contractAddress) {
      return NextResponse.json({ 
        success: false, 
        error: 'Contract address not configured' 
      }, { status: 500 });
    }

    // Create public client for reading contract state
    const publicClient = createPublicClient({
      chain: monadTestnet,
      transport: http(),
    });

    // Check contract balance to ensure it can pay out
    const contractBalance = await publicClient.getBalance({
      address: contractAddress,
    });

    const betAmountWei = parseEther(betAmount.toString());
    const requiredBalance = betAmountWei * BigInt(2); // Need 2x bet amount to pay out

    if (contractBalance < requiredBalance) {
      return NextResponse.json({ 
        success: false, 
        error: 'Contract has insufficient funds to pay out' 
      }, { status: 400 });
    }

    // For now, we'll simulate the game result
    // In a real implementation, the frontend would need to:
    // 1. Create a transaction to call the contract's play() function
    // 2. Have the user sign the transaction with their wallet
    // 3. Send the transaction to the network
    // 4. Wait for confirmation and get the result from events
    
    const result = Math.random() < 0.5; // true = heads, false = tails
    const won = result === choice;

    // Simulate transaction hash
    const transactionHash = "0x" + Math.random().toString(16).substr(2, 64);
    
    return NextResponse.json({
      success: true,
      won,
      result,
      payout: won ? (betAmount * 2).toFixed(2) : "0.00",
      transactionHash,
      contractBalance: (Number(contractBalance) / 1e18).toFixed(4) + " MON"
    });

  } catch (error) {
    console.error('Play game error:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Failed to play game: ' + (error as Error).message 
    }, { status: 500 });
  }
}
