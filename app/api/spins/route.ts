import { NextResponse } from 'next/server';
import { createPublicClient, http } from 'viem';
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

export async function GET() {
  try {
    if (!contractAddress) {
      return NextResponse.json({ spins: [] });
    }

    // Create public client for reading contract data
    const publicClient = createPublicClient({
      chain: monadTestnet,
      transport: http(),
    });

    // Get recent games from the contract
    const recentGames = await publicClient.readContract({
      address: contractAddress,
      abi: COINFLIP_ABI,
      functionName: 'getRecentGames',
      args: [BigInt(10)], // Get last 10 games
    });

    // Transform contract data to match frontend format
    const spins = recentGames.map((game: any, index: number) => ({
      id: index,
      player: game.player,
      choice: game.playerChoice ? 'HEADS' : 'TAILS',
      result: game.result ? 'HEADS' : 'TAILS',
      won: game.won,
      amount: (Number(game.betAmount) / 1e18).toFixed(2),
      timestamp: new Date(Number(game.timestamp) * 1000).toISOString(),
    }));

    return NextResponse.json({ spins });
  } catch (error) {
    console.error('Failed to fetch spins from contract:', error);
    return NextResponse.json({ spins: [] });
  }
}

export async function POST(request: Request) {
  // This endpoint is no longer needed since we get data from the contract
  // But we'll keep it for backward compatibility
  return NextResponse.json({ success: true });
}

