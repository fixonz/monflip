"use client";

import { usePrivy, useCrossAppAccounts, CrossAppAccountWithMetadata, useWallets, useSendTransaction, useCreateWallet } from "@privy-io/react-auth";
import { useAccount, useConnect, useDisconnect } from "wagmi";
import { useEffect, useState } from "react";
import { parseEther, formatEther } from "viem";
import Image from "next/image";

interface GameStats {
  balance: string;
  totalGames: number;
  totalWon: number;
  totalLost: number;
}

export default function RetroLayout({ 
  children, 
  gameStats,
  onWalletBalanceUpdate,
  gameStatsLoading = false
}: { 
  children: React.ReactNode;
  gameStats?: GameStats;
  onWalletBalanceUpdate?: (balance: string) => void;
  gameStatsLoading?: boolean;
}) {
  const { authenticated, user, logout, login } = usePrivy();
  const { linkCrossAppAccount } = useCrossAppAccounts();
  const { wallets } = useWallets();
  const { sendTransaction } = useSendTransaction();
  const { createWallet } = useCreateWallet();
  const [currentTime, setCurrentTime] = useState("");
  const [username, setUsername] = useState<string | null>(null);
  const [showProfile, setShowProfile] = useState(false);
  const [walletBalance, setWalletBalance] = useState<string>("0.00");
  const [spinHistory, setSpinHistory] = useState<any[]>([]);
  const [spinsLoading, setSpinsLoading] = useState(true);

  // Fetch global spins
  useEffect(() => {
    const fetchSpins = async () => {
      try {
        setSpinsLoading(true);
        const response = await fetch('/api/spins');
        const data = await response.json();
        setSpinHistory(data.spins || []);
      } catch (error) {
        console.error('Failed to fetch spins:', error);
      } finally {
        setSpinsLoading(false);
      }
    };

    fetchSpins();
    const interval = setInterval(fetchSpins, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString());
    }, 1000);

    return () => clearInterval(timer);
  }, []);


  useEffect(() => {
    // Check if privy is ready and user is authenticated
    if (authenticated && user) {
      console.log("User authenticated:", user);
      console.log("Linked accounts:", user.linkedAccounts);
      
      // Check if user has linkedAccounts
      if (user.linkedAccounts && user.linkedAccounts.length > 0) {
        // Get the cross app account created using Monad Games ID    
        const crossAppAccount: CrossAppAccountWithMetadata = user.linkedAccounts.filter(account => account.type === "cross_app" && account.providerApp?.id === "cmd8euall0037le0my79qpz42")[0] as CrossAppAccountWithMetadata;

        console.log("Cross app account found:", crossAppAccount);

        // The first embedded wallet created using Monad Games ID, is the wallet address
        if (crossAppAccount && crossAppAccount.embeddedWallets.length > 0) {
          const walletAddress = crossAppAccount.embeddedWallets[0].address;
          
          // Fetch username from MonadClip API via our proxy
          console.log("Fetching username for wallet:", walletAddress);
          fetch(`/api/check-username?wallet=${walletAddress}`)
            .then((res) => {
              console.log("API response status:", res.status);
              return res.json();
            })
            .then((data) => {
              console.log("API response data:", data);
              if (data.user && data.user.username) {
                setUsername(data.user.username);
                console.log("Username found:", data.user.username);
              } else if (data.username) {
                setUsername(data.username);
                console.log("Username found:", data.username);
              } else {
                // Player has not reserved a username yet
                console.log("No username found in response");
                setUsername(null);
              }
            })
            .catch((error) => {
              // Handle API errors gracefully
              console.log("Username API error:", error);
              setUsername(null);
            });
        }
      }
    }
  }, [authenticated, user]);

  // Fetch wallet balance
  useEffect(() => {
    const fetchWalletBalance = async () => {
      if (authenticated && user) {
        // Use the Privy wallet address (this is what sendTransaction uses for payments)
        let walletAddress = user?.wallet?.address;

        if (walletAddress) {
          try {
            const response = await fetch(`/api/wallet-balance?address=${walletAddress}`);
            const data = await response.json();
            if (data.success) {
              setWalletBalance(data.balance);
              onWalletBalanceUpdate?.(data.balance);
            }
          } catch (error) {
            console.error('Failed to fetch wallet balance:', error);
          }
        }
      }
    };

    fetchWalletBalance();
    // Refresh balance every 30 seconds
    const interval = setInterval(fetchWalletBalance, 30000);
    return () => clearInterval(interval);
  }, [authenticated, user, onWalletBalanceUpdate]);

  // Use Monad Games ID wallet if available, otherwise use Privy wallet
  let walletAddress = user?.wallet?.address || "Not Connected";
  let displayAddress = walletAddress !== "Not Connected" 
    ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`
    : walletAddress;

  // If user has linked Monad Games ID, show that wallet instead
  if (user?.linkedAccounts && user.linkedAccounts.length > 0) {
    const crossAppAccount = user.linkedAccounts.find(account => 
      account.type === "cross_app" && 
      account.providerApp?.id === "cmd8euall0037le0my79qpz42"
    );
    
    if (crossAppAccount && (crossAppAccount as any).embeddedWallets?.length > 0) {
      const monadGamesWallet = (crossAppAccount as any).embeddedWallets[0].address;
      displayAddress = `${monadGamesWallet.slice(0, 6)}...${monadGamesWallet.slice(-4)}`;
    }
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-retro-silver border-b-4 border-black p-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-4xl font-bold rainbow-text" style={{ 
              background: 'linear-gradient(to right, #ff00ff, #00ffff)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              🪙 MONFLIP - FLIP THE COIN! 🪙
            </h1>
            {authenticated && (
              <div className="flex flex-col items-end gap-2">
                <div className="flex gap-4 items-center">
                  <button
                    onClick={() => setShowProfile(true)}
                    className="retro-button text-lg px-6 py-3"
                  >
                    👤 {username || "PROFILE"}
                  </button>
                  <button onClick={logout} className="retro-button">
                    🚪 LOGOUT
                  </button>
                </div>
                {gameStats && (
                  <div className="text-xs text-white/80 bg-black/30 px-2 py-1 rounded border border-gray-600">
                    🎮 {gameStats.totalGames} flips | ✅ {gameStats.totalWon} | ❌ {gameStats.totalLost}
                  </div>
                )}
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Marquee */}
      <div className="bg-retro-yellow text-black py-2 overflow-hidden border-b-2 border-black">
        <div className="whitespace-nowrap">
          <span className="marquee inline-block">
            ★ WELCOME TO THE COOLEST COINFLIP GAME ON MONAD! ★ 
            FLIP COINS! WIN MON! TELL YOUR FRIENDS! ★ 
            MAX BET: 0.1 MON ★ 50/50 CHANCE TO WIN! ★
          </span>
        </div>
      </div>

      {/* Global Spins Display */}
      <div className="bg-gray-900 border-b-2 border-yellow-600 py-2">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            <h3 className="text-yellow-400 font-bold text-sm flex items-center gap-2">
              🌍 LIVE GLOBAL SPINS
            </h3>
            <div className="text-xs text-green-400 font-bold">● LIVE</div>
          </div>
          <div className="mt-2 text-center">
            <div className="text-gray-300 text-sm">
              {spinsLoading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-yellow-400"></div>
                  <span className="text-yellow-400">Loading spins...</span>
                </div>
              ) : spinHistory.length > 0 ? (
                <div className="flex items-center justify-start gap-2 overflow-x-auto">
                  {spinHistory.slice(0, 10).map((spin, index) => (
                    <div 
                      key={spin.id} 
                      className="cursor-pointer transition-all duration-200 hover:scale-110"
                      title={`${spin.player} - ${spin.amount}MON - ${spin.result ? 'HEADS' : 'TAILS'} - ${spin.won ? 'WON' : 'LOST'}`}
                    >
                      <Image 
                        src={spin.result ? '/heads.png' : '/tails.png'} 
                        alt={spin.result ? 'Heads' : 'Tails'}
                        width={32}
                        height={32}
                        className={`rounded-full border-2 ${
                          spin.won 
                            ? 'border-green-400 shadow-lg shadow-green-400/50 brightness-110' 
                            : 'border-red-500 shadow-lg shadow-red-500/50 brightness-75 grayscale'
                        }`}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <span className="text-gray-500">No spins yet. Be the first!</span>
              )}
            </div>
          </div>
        </div>
      </div>


      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-4 grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-4">
          {/* House Balance */}
          <div className="retro-panel bg-gradient-to-br from-yellow-600 to-yellow-800 border-yellow-400">
            <h2 className="text-lg font-bold text-black mb-2 text-center">🏠 HOUSE BALANCE</h2>
            {gameStatsLoading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-black"></div>
                <span className="text-black text-sm">Loading...</span>
              </div>
            ) : gameStats ? (
              <>
                <p className="text-2xl font-bold text-black text-center">{gameStats.balance} MON</p>
                <p className="text-xs text-yellow-900 text-center mt-1">Available for payouts</p>
              </>
            ) : (
              <p className="text-black text-center">Unable to load</p>
            )}
          </div>

          <div className="retro-panel">
            <h3 className="font-bold text-lg mb-2 text-center bg-retro-blue text-white p-1">
              CURRENT TIME
            </h3>
            <p className="text-xl font-bold text-center">
              {currentTime}
            </p>
          </div>

          <div className="retro-panel text-center text-sm">
            <p className="font-bold mb-2">NAVIGATION</p>
            <div className="space-y-1">
              <a href="https://monadclip.fun" target="_blank" className="block hover:text-retro-blue">→ MONADCLIP HOME</a>
              <a href="https://testnet.monad.xyz" target="_blank" className="block hover:text-retro-blue">→ MONAD TESTNET</a>
            </div>
          </div>
        </div>

        {/* Main Game Area */}
        <div className="lg:col-span-3">
          {children}
        </div>
      </div>

      {/* Footer */}
      <div className="bg-retro-silver border-t-4 border-black mt-8 p-4 text-center">
        <p className="text-sm">
          Copyright © 2025 MonFlip | Best viewed in any modern browser | Made with ❤️ on MONAD
        </p>
      </div>

      {/* Profile Modal */}
      {showProfile && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="retro-panel max-w-md w-full mx-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold rainbow-text">👤 PLAYER PROFILE</h2>
              <button
                onClick={() => setShowProfile(false)}
                className="text-2xl font-bold hover:text-red-600"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              {/* Username */}
              <div className="retro-inset p-4">
                <h3 className="font-bold mb-2">🎮 GAMER NAME:</h3>
                {username ? (
                  <p className="text-xl font-bold text-green-600">{username}</p>
                ) : (
                  <div className="space-y-2">
                    <p className="text-sm text-gray-600">No Monad Games ID linked</p>
                    <button
                      onClick={() => linkCrossAppAccount({appId: 'cmd8euall0037le0my79qpz42'})}
                      className="retro-button text-sm"
                    >
                      🎮 LINK MONAD GAMES ID
                    </button>
                  </div>
                )}
              </div>

              {/* Wallet */}
              <div className="retro-inset p-4">
                <h3 className="font-bold mb-2">💰 WALLET ADDRESS:</h3>
                <p className="font-mono text-sm break-all">{displayAddress}</p>
              </div>

              {/* Game Stats */}
              <div className="retro-inset p-4">
                <h3 className="font-bold mb-2">📊 GAME STATS:</h3>
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-blue-600">{gameStats?.totalGames || 0}</p>
                    <p className="text-sm">Games Played</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-green-600">{gameStats?.totalWon || 0}</p>
                    <p className="text-sm">Games Won</p>
                  </div>
                </div>
                <div className="mt-4 text-center">
                  <p className="text-lg font-bold text-purple-600">{walletBalance} MON</p>
                  <p className="text-sm">Your Balance</p>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex gap-2">
                <button
                  onClick={() => setShowProfile(false)}
                  className="retro-button flex-1"
                >
                  🎮 PLAY GAME
                </button>
                <button
                  onClick={logout}
                  className="retro-button bg-red-500 hover:bg-red-600"
                >
                  🚪 LOGOUT
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

