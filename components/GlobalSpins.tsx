"use client";

import { useState, useEffect } from "react";
import Image from "next/image";

interface GlobalSpin {
  id: string;
  result: boolean;
  won: boolean;
  amount: string;
  player: string;
  timestamp: number;
}

export default function GlobalSpins() {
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

  return (
    <div className="bg-gray-800 border border-gray-600 mx-1 mb-1">
      <div className="flex items-center justify-between px-1 py-0.5 bg-gray-900 border-b border-gray-600">
        <h3 className="font-bold text-yellow-400 flex items-center gap-1 text-xs">
          <span>🌍</span> GLOBAL SPINS
        </h3>
        <div className="text-xs text-gray-400">Live</div>
      </div>
      
      {spinHistory.length > 0 ? (
        <div className="p-0.5">
          <div className="flex gap-1 justify-center">
            {spinHistory.slice(0, 8).map((spin, index) => (
              <div 
                key={spin.id} 
                className={`relative group cursor-pointer ${
                  index === 0 ? 'animate-fadeInScale' : ''
                }`}
                title={`${spin.player} - ${spin.won ? 'WON' : 'LOST'} ${spin.amount} MONAD`}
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
                
                {/* Hover tooltip */}
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-1 px-1 py-0.5 bg-black text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-10">
                  {spin.player}
                  <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-2 border-r-2 border-t-2 border-transparent border-t-black"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center text-gray-500 text-xs py-1">
          No spins yet. Be the first!
        </div>
      )}
    </div>
  );
}
