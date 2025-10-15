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
      return NextResponse.json({ 
        totalGames: 0,
        totalWon: 0,
        totalLost: 0,
        contractBalance: "0.00"
      });
    }

    // Create public client for reading contract data
    const publicClient = createPublicClient({
      chain: monadTestnet,
      transport: http(),
    });

    // Get contract statistics
    const [totalGames, totalWon, totalLost, contractBalance] = await Promise.all([
      publicClient.readContract({
        address: contractAddress,
        abi: COINFLIP_ABI,
        functionName: 'totalGamesPlayed',
      }),
      publicClient.readContract({
        address: contractAddress,
        abi: COINFLIP_ABI,
        functionName: 'totalWon',
      }),
      publicClient.readContract({
        address: contractAddress,
        abi: COINFLIP_ABI,
        functionName: 'totalLost',
      }),
      publicClient.getBalance({
        address: contractAddress,
      }),
    ]);

    const balanceFormatted = (Number(contractBalance) / 1e18).toFixed(4);
    
    console.log(`Contract ${contractAddress} balance: ${contractBalance} wei = ${balanceFormatted} MON`);

    return NextResponse.json({
      totalGames: Number(totalGames),
      totalWon: Number(totalWon),
      totalLost: Number(totalLost),
      contractBalance: balanceFormatted
    });
  } catch (error) {
    console.error('Failed to fetch game stats from contract:', error);
    return NextResponse.json({ 
      totalGames: 0,
      totalWon: 0,
      totalLost: 0,
      contractBalance: "0.00"
    });
  }
}
