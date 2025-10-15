"use client";

export default function GameHistory() {
  return (
    <div className="retro-panel text-center">
      <h2 className="text-xl font-bold mb-4 text-yellow-400">
        📊 GAME STATISTICS
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-blue-500 to-blue-700 border-blue-800 p-4 rounded-lg">
          <h3 className="text-lg font-bold text-blue-100 mb-2">🎯 FAIR PLAY</h3>
          <p className="text-blue-200 text-sm">50/50 chance every flip. No house edge, pure luck!</p>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-green-700 border-green-800 p-4 rounded-lg">
          <h3 className="text-lg font-bold text-green-100 mb-2">⚡ INSTANT</h3>
          <p className="text-green-200 text-sm">Results in seconds. No waiting, pure excitement!</p>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-purple-700 border-purple-800 p-4 rounded-lg">
          <h3 className="text-lg font-bold text-purple-100 mb-2">🌍 GLOBAL</h3>
          <p className="text-purple-200 text-sm">Play with players worldwide on Monad Testnet!</p>
        </div>
      </div>
    </div>
  );
}