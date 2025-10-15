import { NextRequest, NextResponse } from 'next/server';
import { createPublicClient, http } from 'viem';

// Monad Testnet configuration
const monadTestnet = {
  id: 10143,
  name: "Monad Testnet",
  nativeCurrency: {
    decimals: 18,
    name: "Monad",
    symbol: "MON",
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

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const walletAddress = searchParams.get('address');

    if (!walletAddress) {
      return NextResponse.json({ 
        success: false, 
        error: 'Wallet address is required' 
      }, { status: 400 });
    }

    // Create public client for reading balance
    const publicClient = createPublicClient({
      chain: monadTestnet,
      transport: http(),
    });

    // Get wallet balance
    const balance = await publicClient.getBalance({
      address: walletAddress as `0x${string}`,
    });

    const balanceFormatted = (Number(balance) / 1e18).toFixed(4);
    
    console.log(`Balance check for ${walletAddress}: ${balance.toString()} wei = ${balanceFormatted} MON`);

    return NextResponse.json({
      success: true,
      balance: balanceFormatted,
      balanceWei: balance.toString()
    });

  } catch (error) {
    console.error('Failed to fetch wallet balance:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Failed to fetch wallet balance' 
    }, { status: 500 });
  }
}
