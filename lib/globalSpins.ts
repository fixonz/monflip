// Global spin history storage (in production, this would be in a database)
export interface GlobalSpin {
  id: string;
  result: boolean; // true = heads, false = tails
  won: boolean;
  amount: string;
  player: string;
  timestamp: number;
}

// In-memory storage (will reset on server restart, but good for demo)
let globalSpins: GlobalSpin[] = [];

export function addGlobalSpin(spin: Omit<GlobalSpin, 'id' | 'timestamp'>) {
  const newSpin: GlobalSpin = {
    ...spin,
    id: Math.random().toString(36).substring(7),
    timestamp: Date.now(),
  };
  
  globalSpins = [newSpin, ...globalSpins].slice(0, 50); // Keep last 50 spins
  return newSpin;
}

export function getGlobalSpins(limit: number = 10): GlobalSpin[] {
  return globalSpins.slice(0, limit);
}

