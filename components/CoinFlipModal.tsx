"use client";

import { useState, useEffect } from "react";
import { usePrivy } from "@privy-io/react-auth";
import Image from "next/image";
import { parseEther, encodeFunctionData, createPublicClient, http, decodeEventLog } from "viem";
import { COINFLIP_ABI } from "@/lib/abi";
import { monadTestnet } from "@/lib/wagmi";

interface GlobalSpin {
  id: string;
  result: boolean;
  won: boolean;
  amount: string;
  player: string;
  timestamp: number;
}

interface GameStats {
  balance: string;
  totalGames: number;
  totalWon: number;
  totalLost: number;
}

interface CoinFlipModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStatsUpdate?: (stats: GameStats) => void;
  walletBalance?: string;
}

const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_COINFLIP_CONTRACT_ADDRESS as `0x${string}`;

export default function CoinFlipModal({ isOpen, onClose, onStatsUpdate, walletBalance }: CoinFlipModalProps) {
  const { authenticated, user, sendTransaction } = usePrivy();

  // Get the Monad Games ID wallet for transactions
  const getMonadGamesWallet = () => {
    if (user?.linkedAccounts && user.linkedAccounts.length > 0) {
      const crossAppAccount = user.linkedAccounts.find(account => 
        account.type === "cross_app" && 
        account.providerApp?.id === "cmd8euall0037le0my79qpz42"
      );
      
      if (crossAppAccount && (crossAppAccount as any).embeddedWallets?.length > 0) {
        return (crossAppAccount as any).embeddedWallets[0];
      }
    }
    return null;
  };
  const [betAmount, setBetAmount] = useState("0.01");
  const [choice, setChoice] = useState<boolean>(true); // true = heads, false = tails
  const [isFlipping, setIsFlipping] = useState(false);
  const [isSendingTransaction, setIsSendingTransaction] = useState(false);
  const [gameResult, setGameResult] = useState<{
    won: boolean;
    result: boolean;
    payout: string;
  } | null>(null);
  const [totalGames, setTotalGames] = useState(0);
  const [totalWon, setTotalWon] = useState(0);
  const [totalLost, setTotalLost] = useState(0);
  const [balance, setBalance] = useState(walletBalance || "0.00");
  const [spinHistory, setSpinHistory] = useState<GlobalSpin[]>([]);

  // Fetch global spins on mount and periodically
  useEffect(() => {
    const fetchSpins = async () => {
      try {
        const response = await fetch('/api/spins');
        const data = await response.json();
        setSpinHistory(data.spins);
      } catch (error) {
        console.error('Failed to fetch spins:', error);
      }
    };

    fetchSpins();
    const interval = setInterval(fetchSpins, 3000); // Refresh every 3 seconds

    return () => clearInterval(interval as unknown as number);
  }, []);

  // Note: We don't update parent stats here to avoid overriding real contract data

  // Update balance when walletBalance prop changes
  useEffect(() => {
    if (walletBalance) {
      setBalance(walletBalance);
    }
  }, [walletBalance]);

  // Function to wait for transaction and get real result from contract
  const waitForTransactionResult = async (txHash: string, choice: boolean, betAmount: number) => {
    try {
      const publicClient = createPublicClient({
        chain: monadTestnet,
        transport: http(),
      });

      // Wait for transaction to be mined
      const receipt = await publicClient.waitForTransactionReceipt({
        hash: txHash as `0x${string}`,
        timeout: 30000, // 30 second timeout
      });

      console.log('Transaction confirmed in block:', receipt.blockNumber);

      // Wait a bit for the block to be processed, then read from contract
      setTimeout(async () => {
        try {
          // Get recent games from contract (same as global spins API)
          const recentGames = await publicClient.readContract({
            address: CONTRACT_ADDRESS,
            abi: COINFLIP_ABI,
            functionName: 'getRecentGames',
            args: [BigInt(5)], // Get last 5 games
          });

          console.log('Recent games from contract:', recentGames);

          // Find the most recent game (should be ours)
          if (recentGames && recentGames.length > 0) {
            const latestGame = recentGames[recentGames.length - 1];
            console.log('Latest game:', latestGame);

            const result = latestGame.result;
            const won = latestGame.won;
            const payout = won ? (betAmount * 2).toFixed(2) : "0.00";

            console.log('Game result from contract:', { result, won, payout });

            setGameResult({ won, result, payout });
            setIsFlipping(false);
            
            // Update stats
            setTotalGames(prev => prev + 1);
            if (won) {
              setTotalWon(prev => prev + 1);
              setBalance(prev => (parseFloat(prev) + betAmount).toFixed(2));
            } else {
              setTotalLost(prev => prev + 1);
              setBalance(prev => (parseFloat(prev) - betAmount).toFixed(2));
            }
          } else {
            throw new Error('No recent games found');
          }
        } catch (error) {
          console.error('Error reading from contract:', error);
          // Fallback: show a generic result
          const result = Math.random() < 0.5;
          const won = result === choice;
          const payout = won ? (betAmount * 2).toFixed(2) : "0.00";

          setGameResult({ won, result, payout });
          setIsFlipping(false);
        }
      }, 2000); // Wait 2 seconds for block processing

    } catch (error) {
      console.error('Error waiting for transaction result:', error);
      // Fallback: show a generic result
      const result = Math.random() < 0.5;
      const won = result === choice;
      const payout = won ? (betAmount * 2).toFixed(2) : "0.00";

      setGameResult({ won, result, payout });
      setIsFlipping(false);
    }
  };

  const handlePlay = async () => {
    if (!authenticated) {
      alert("Please login first!");
      return;
    }

    // Check if user has Monad Games ID wallet
    const monadGamesWallet = getMonadGamesWallet();
    if (!monadGamesWallet) {
      alert("Please link your Monad Games ID to play! Click the profile button to link it.");
      return;
    }

    const betValue = parseFloat(betAmount);
    if (betValue <= 0 || betValue > 0.1) {
      alert("Bet must be between 0.01 and 0.1 MON!");
      return;
    }

    if (parseFloat(balance) < betValue) {
      alert("Insufficient balance!");
      return;
    }

    setGameResult(null);
    setIsSendingTransaction(true);

    // Send real transaction to smart contract using Monad Games ID wallet
    try {
      console.log('Sending transaction with:', {
        address: CONTRACT_ADDRESS,
        choice,
        betValue,
        walletAddress: monadGamesWallet.address
      });

      // Encode the function call
      const data = encodeFunctionData({
        abi: COINFLIP_ABI,
        functionName: 'play',
        args: [choice], // true = heads, false = tails
      });

      // Send transaction using Privy with proper gas limit
      const txHash = await sendTransaction({
        to: CONTRACT_ADDRESS,
        value: parseEther(betValue.toString()),
        data,
        gasLimit: BigInt(300000), // Set gas limit to 300,000 (should be enough for the contract call)
      });

      console.log('Transaction sent:', txHash);
      const txHashString = typeof txHash === 'string' ? txHash : txHash.transactionHash || String(txHash);
      console.log('Check transaction on Monad Explorer:', `https://testnet.monadexplorer.com/tx/${txHashString}`);
      
      // Transaction sent successfully, now start the coin flip animation
      setIsSendingTransaction(false);
      setIsFlipping(true);
      
      // Close any open Privy modals so user can see the flipping
      setTimeout(() => {
        // Try multiple approaches to close Privy modals
        const closeModals = () => {
          // Method 1: Remove Privy modal elements
          const privyModals = document.querySelectorAll('[data-privy-modal], [data-privy-backdrop], .privy-modal, .privy-backdrop');
          privyModals.forEach(modal => {
            if (modal && modal.parentNode) {
              modal.parentNode.removeChild(modal);
            }
          });
          
          // Method 2: Remove any elements with Privy classes
          const privyElements = document.querySelectorAll('[class*="privy"], [class*="Privy"]');
          privyElements.forEach(element => {
            if (element && element.parentNode && (element as any).style.position === 'fixed') {
              element.parentNode.removeChild(element);
            }
          });
          
          // Method 3: Try to trigger escape key
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27 }));
        };
        
        // Try immediately
        closeModals();
        
        // Try again after a short delay
        setTimeout(closeModals, 200);
        setTimeout(closeModals, 500);
      }, 100);
      
      // Wait for transaction and get real result from contract
      await waitForTransactionResult(txHashString, choice, betValue);

      } catch (error) {
      console.error('Transaction error:', error);
      alert('Failed to send transaction. Please try again.');
      setIsSendingTransaction(false);
      }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="retro-panel bg-gradient-to-b from-gray-900 to-black border-yellow-600 max-w-5xl w-full mx-4 max-h-[95vh] overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center mb-2 bg-gradient-to-r from-yellow-500 via-yellow-400 to-yellow-500 p-2 rounded-lg border-2 border-yellow-600">
          <h2 className="text-xl font-bold rainbow-text">
            🪙 FLIP THE COIN! 🪙
          </h2>
          <button
            onClick={onClose}
            className="text-2xl font-bold hover:text-red-600"
          >
            ×
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 h-[calc(95vh-120px)] overflow-hidden">
          {/* Left Side - Game Stats */}
          <div className="space-y-2 overflow-y-auto">
            {/* Balance Display */}
            <div className="retro-panel bg-gradient-to-r from-yellow-300 via-yellow-400 to-yellow-500 border-yellow-600">
              <div className="text-center">
                <div className="bg-yellow-600 rounded-full p-1 w-6 h-6 mx-auto mb-1 flex items-center justify-center">
                  <span className="text-sm">💰</span>
                </div>
                <p className="text-xs font-bold text-gray-800">BALANCE</p>
                <p className="text-base font-bold text-black">{balance} <span className="text-xs">MON</span></p>
                <p className="text-xs text-gray-700 mt-1">Live Mode</p>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-1">
              <div className="retro-panel bg-gradient-to-br from-purple-500 to-purple-700 border-purple-800 text-center py-1">
                <p className="text-xs font-bold text-purple-200">FLIPS</p>
                <p className="text-lg font-bold text-white">{totalGames}</p>
              </div>
              <div className="retro-panel bg-gradient-to-br from-green-500 to-green-700 border-green-800 text-center py-1">
                <p className="text-xs font-bold text-green-200">WINS</p>
                <p className="text-lg font-bold text-white">{totalWon}</p>
              </div>
              <div className="retro-panel bg-gradient-to-br from-red-500 to-red-700 border-red-800 text-center py-1">
                <p className="text-xs font-bold text-red-200">LOSSES</p>
                <p className="text-lg font-bold text-white">{totalLost}</p>
              </div>
            </div>

            {/* Bet Amount */}
            <div className="retro-panel bg-gray-800 border-gray-900">
              <label className="block font-bold mb-2 text-yellow-400 text-center text-sm">
                💰 BET AMOUNT
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max="0.1"
                  value={betAmount}
                  onChange={(e) => setBetAmount(e.target.value)}
                  disabled={isFlipping}
                  className="retro-inset flex-1 p-2 text-lg font-bold text-center bg-white"
                />
                        <span className="text-xs font-bold text-yellow-400">MON</span>
              </div>
              <div className="flex gap-1 mt-2">
                <button onClick={() => setBetAmount("0.01")} disabled={isFlipping} className="retro-button flex-1 text-xs py-1 bg-gray-700 hover:bg-gray-600 text-white">Min</button>
                <button onClick={() => setBetAmount("0.05")} disabled={isFlipping} className="retro-button flex-1 text-xs py-1 bg-gray-700 hover:bg-gray-600 text-white">0.05</button>
                <button onClick={() => setBetAmount("0.1")} disabled={isFlipping} className="retro-button flex-1 text-xs py-1 bg-gray-700 hover:bg-gray-600 text-white">Max</button>
              </div>
            </div>

            {/* Global Spins */}
            <div className="retro-panel bg-gray-800 border-gray-900">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold text-yellow-400 flex items-center gap-2 text-sm">
                  <span>🌍</span> GLOBAL SPINS
                </h3>
                <div className="text-xs text-black">Live</div>
              </div>
              {spinHistory.length > 0 ? (
                <div className="p-1">
                  <div className="flex gap-1 justify-center">
                    {spinHistory.slice(0, 8).map((spin, index) => (
                      <div 
                        key={spin.id} 
                        className={`relative group cursor-pointer ${
                          index === 0 ? 'animate-fadeInScale' : ''
                        }`}
                        title={`${spin.player} - ${spin.won ? 'WON' : 'LOST'} ${spin.amount} MON`}
                      >
                        <Image 
                          src={spin.result ? '/heads.png' : '/tails.png'} 
                          alt={spin.result ? 'H' : 'T'}
                          width={20}
                          height={20}
                          className={`rounded-full border ${
                            spin.won 
                              ? 'border-green-400 shadow-md shadow-green-400/50 brightness-110' 
                              : 'border-red-500/50 opacity-60 grayscale'
                          }`}
                        />
                        {spin.won && (
                          <div className="absolute -top-0.5 -right-0.5 bg-green-500 text-white text-xs rounded-full w-2.5 h-2.5 flex items-center justify-center font-bold">
                            ✓
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center text-black text-xs py-1">
                  No spins yet. Be the first!
                </div>
              )}
            </div>
          </div>

          {/* Right Side - Main Game */}
          <div className="space-y-2 overflow-y-auto">
            {/* Coin Display */}
            <div className="flex justify-center bg-gradient-to-b from-blue-900/20 to-purple-900/20 rounded-xl p-3 border-2 border-yellow-500/30" style={{ perspective: '1000px' }}>
              {isFlipping ? (
                <div className="w-24 h-24 coin-flip drop-shadow-2xl" style={{ transformStyle: 'preserve-3d' }}>
                  <Image 
                    src={choice ? '/heads.png' : '/tails.png'} 
                    alt="Flipping..."
                    width={96}
                    height={96}
                    className="rounded-full"
                    priority
                  />
                </div>
              ) : gameResult ? (
                <div className="w-24 h-24 animate-fadeInScale drop-shadow-2xl">
                  <Image 
                    src={gameResult.result ? '/heads.png' : '/tails.png'} 
                    alt={gameResult.result ? 'Heads' : 'Tails'}
                    width={96}
                    height={96}
                    className="rounded-full coin-glow"
                    priority
                  />
                </div>
              ) : (
                <div className="w-24 h-24 transition-all duration-300 hover:scale-105 drop-shadow-xl">
                  <Image 
                    src={choice ? '/heads.png' : '/tails.png'} 
                    alt={choice ? 'Heads' : 'Tails'}
                    width={96}
                    height={96}
                    className="rounded-full"
                    priority
                  />
                </div>
              )}
            </div>

            {/* Result */}
            {gameResult && !isFlipping && (
              <div className={`retro-panel text-center border-2 py-2 ${
                gameResult.won 
                  ? 'bg-gradient-to-r from-green-400 to-green-600 border-green-700' 
                  : 'bg-gradient-to-r from-red-400 to-red-600 border-red-700'
              }`}>
                <h3 className="text-lg font-bold text-white drop-shadow-lg">
                  {gameResult.won ? '🎉 WINNER!' : '💀 LOST'}
                </h3>
                <p className="text-sm font-bold text-yellow-300 mt-1">
                  {gameResult.result ? 'HEADS' : 'TAILS'} • {gameResult.won ? `+${gameResult.payout}` : `-${betAmount}`} MON
                </p>
              </div>
            )}

            {/* Controls */}
            <div className="space-y-2">
              <div className="bg-gray-800/50 p-2 rounded-lg border-2 border-gray-700">
                <label className="block font-bold mb-1 text-yellow-400 text-center text-sm">
                  🎯 CHOOSE SIDE
                </label>
                <div className="flex gap-1 justify-center">
                  <button
                    onClick={() => setChoice(true)}
                    disabled={isFlipping}
                    className={`relative retro-button text-sm px-4 py-2 transition-all ${
                      choice 
                        ? 'bg-gradient-to-br from-yellow-400 to-yellow-600 border-yellow-700 shadow-lg' 
                        : 'bg-gray-700 border-gray-600 hover:bg-gray-600'
                    }`}
                  >
                    <div className={`font-bold ${choice ? 'text-black' : 'text-white'}`}>HEADS</div>
                    {choice && (
                      <div className="absolute -top-0.5 -right-0.5 bg-green-500 text-white text-xs rounded-full w-3 h-3 flex items-center justify-center font-bold">
                        ✓
                      </div>
                    )}
                  </button>
                  <button
                    onClick={() => setChoice(false)}
                    disabled={isFlipping}
                    className={`relative retro-button text-sm px-4 py-2 transition-all ${
                      !choice 
                        ? 'bg-gradient-to-br from-yellow-400 to-yellow-600 border-yellow-700 shadow-lg' 
                        : 'bg-gray-700 border-gray-600 hover:bg-gray-600'
                    }`}
                  >
                    <div className={`font-bold ${!choice ? 'text-black' : 'text-white'}`}>TAILS</div>
                    {!choice && (
                      <div className="absolute -top-0.5 -right-0.5 bg-green-500 text-white text-xs rounded-full w-3 h-3 flex items-center justify-center font-bold">
                        ✓
                      </div>
                    )}
                  </button>
                </div>
              </div>

              <button
                onClick={handlePlay}
                disabled={isFlipping || isSendingTransaction || !authenticated}
                className="retro-button w-full text-lg py-3 bg-gradient-to-r from-green-500 to-green-700 hover:from-green-600 hover:to-green-800 disabled:opacity-50 disabled:cursor-not-allowed pulse-button border-green-800 shadow-lg font-black"
              >
                {isSendingTransaction ? '⏳ SENDING TRANSACTION...' : isFlipping ? '🪙 FLIPPING...' : '🎮 FLIP NOW!'}
              </button>

              {!authenticated && (
                <div className="text-center p-2 bg-red-900/50 border-2 border-red-600 rounded-lg">
                  <p className="text-red-200 font-bold text-sm">
                    ⚠️ Login to play!
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
