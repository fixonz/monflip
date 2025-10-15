"use client";

import { usePrivy } from "@privy-io/react-auth";
import { useState, useEffect } from "react";
import RetroLayout from "@/components/RetroLayout";
import CoinFlipModal from "@/components/CoinFlipModal";
import GameHistory from "@/components/GameHistory";

interface GameStats {
  balance: string;
  totalGames: number;
  totalWon: number;
  totalLost: number;
}

export default function Home() {
  const { ready, authenticated, login } = usePrivy();
  const [gameStats, setGameStats] = useState<GameStats | undefined>();
  const [showGameModal, setShowGameModal] = useState(false);
  const [walletBalance, setWalletBalance] = useState<string>("0.00");
  const [gameStatsLoading, setGameStatsLoading] = useState(true);

  // Fetch real game stats from the contract
  useEffect(() => {
    const fetchGameStats = async () => {
      try {
        setGameStatsLoading(true);
        const response = await fetch(`/api/game-stats?t=${Date.now()}`);
        const stats = await response.json();
        setGameStats({
          balance: stats.contractBalance,
          totalGames: stats.totalGames,
          totalWon: stats.totalWon,
          totalLost: stats.totalLost,
        });
      } catch (error) {
        console.error('Failed to fetch game stats:', error);
      } finally {
        setGameStatsLoading(false);
      }
    };

    fetchGameStats();
    // Refresh stats every 10 seconds
    const interval = setInterval(fetchGameStats, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleWalletBalanceUpdate = (balance: string) => {
    setWalletBalance(balance);
  };

  if (!ready) {
    return (
      <RetroLayout gameStats={gameStats} onWalletBalanceUpdate={handleWalletBalanceUpdate} gameStatsLoading={gameStatsLoading}>
        <div className="text-center py-20">
          <p className="text-2xl font-bold blink">LOADING...</p>
        </div>
      </RetroLayout>
    );
  }

  if (!authenticated) {
    return (
      <RetroLayout gameStats={gameStats} onWalletBalanceUpdate={handleWalletBalanceUpdate} gameStatsLoading={gameStatsLoading}>
        <div className="max-w-4xl mx-auto">
          <div className="retro-panel text-center mb-8 slide-in-top">
            <h1 className="text-4xl font-bold mb-4 rainbow-text">
              ★ WELCOME TO MONFLIP! ★
            </h1>
            <p className="text-xl mb-6 slide-in-bottom">
              THE COOLEST COINFLIP GAME ON MONAD TESTNET!
            </p>
            <button
              onClick={login}
              className="retro-button text-xl px-8 py-4 fade-in-scale pulse-button"
            >
              🎮 CLICK HERE TO PLAY! 🎮
            </button>
          </div>

          <div className="retro-panel mb-8 slide-in-left">
            <h2 className="text-2xl font-bold mb-4 text-center" style={{ color: '#0000ff' }}>
              HOW TO PLAY:
            </h2>
            <ul className="space-y-2 text-lg">
              <li>✓ Choose HEADS or TAILS</li>
              <li>✓ Place your bet (max 0.1 MONAD)</li>
              <li>✓ Win = Double your bet!</li>
              <li>✓ Lose = Better luck next time!</li>
            </ul>
          </div>

          <div className="retro-panel text-center slide-in-right">
            <p className="text-sm">
              POWERED BY MONAD TESTNET BLOCKCHAIN
            </p>
          </div>
        </div>
      </RetroLayout>
    );
  }

  return (
    <RetroLayout gameStats={gameStats} onWalletBalanceUpdate={handleWalletBalanceUpdate}>
      <div className="max-w-6xl mx-auto p-4">
        {/* Game Info Section */}
        <div className="retro-panel text-center mb-8 slide-in-top">
          <h1 className="text-4xl font-bold mb-6 rainbow-text">
            🪙 MONFLIP - THE ULTIMATE COINFLIP GAME! 🪙
          </h1>
          <p className="text-xl mb-8 slide-in-bottom">
            Experience the thrill of coinflip gambling on Monad Testnet!
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="retro-panel bg-gradient-to-br from-blue-500 to-blue-700 border-blue-800">
              <h3 className="text-xl font-bold mb-2 text-blue-100">🎯 50/50 CHANCE</h3>
              <p className="text-blue-200">Pure luck, no skill required! Choose heads or tails and flip your way to victory.</p>
            </div>
            <div className="retro-panel bg-gradient-to-br from-green-500 to-green-700 border-green-800">
              <h3 className="text-xl font-bold mb-2 text-green-100">💰 DOUBLE YOUR BET</h3>
              <p className="text-green-200">Win and double your MONAD! Max bet: 0.1 MONAD per flip.</p>
            </div>
            <div className="retro-panel bg-gradient-to-br from-purple-500 to-purple-700 border-purple-800">
              <h3 className="text-xl font-bold mb-2 text-purple-100">🌍 GLOBAL FEED</h3>
              <p className="text-purple-200">See live spins from players worldwide. Join the community!</p>
            </div>
          </div>

          <button
            onClick={() => setShowGameModal(true)}
            className="retro-button text-2xl px-12 py-6 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 pulse-button border-yellow-700 shadow-2xl font-black"
          >
            🎮 PLAY NOW! 🎮
          </button>
        </div>

        {/* How to Play */}
        <div className="retro-panel mb-8 slide-in-left">
          <h2 className="text-2xl font-bold mb-6 text-center" style={{ color: '#00ff00' }}>
            🎲 HOW TO PLAY:
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="bg-yellow-500 text-black font-bold px-3 py-1 rounded-full text-sm">1</div>
                <div>
                  <h3 className="font-bold text-yellow-400 mb-1">Choose Your Side</h3>
                  <p className="text-black">Pick HEADS or TAILS - it&apos;s a 50/50 chance!</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="bg-yellow-500 text-black font-bold px-3 py-1 rounded-full text-sm">2</div>
                <div>
                  <h3 className="font-bold text-yellow-400 mb-1">Set Your Bet</h3>
                  <p className="text-black">Choose bet amount from 0.01 to 0.1 MONAD</p>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="bg-yellow-500 text-black font-bold px-3 py-1 rounded-full text-sm">3</div>
                <div>
                  <h3 className="font-bold text-yellow-400 mb-1">Flip the Coin</h3>
                  <p className="text-black">Watch the coin spin and hope for the best!</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="bg-yellow-500 text-black font-bold px-3 py-1 rounded-full text-sm">4</div>
                <div>
                  <h3 className="font-bold text-yellow-400 mb-1">Win or Lose</h3>
                  <p className="text-black">Win = Double your bet! Lose = Better luck next time!</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Game History */}
        <GameHistory />

        {/* Game Modal */}
        <CoinFlipModal 
          isOpen={showGameModal} 
          onClose={() => setShowGameModal(false)}
          walletBalance={walletBalance}
        />
      </div>
    </RetroLayout>
  );
}

