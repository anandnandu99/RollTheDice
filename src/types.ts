export interface RollResult {
  id: string;
  timestamp: number;
  betAmount: number;
  targetNumber: number;
  dice: [number, number, number, number, number, number];
  matches: number;
  multiplier: number;
  payout: number;
  netProfit: number;
  balanceAfter: number;
}

export interface GameStats {
  totalRolls: number;
  totalWagered: number;
  totalPayout: number;
  netProfit: number;
  wins: number;
  losses: number;
  biggestWin: number;
  matchDistribution: {
    0: number;
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
    6: number;
  };
}

export type ChipValue = 10 | 25 | 50 | 100 | 250 | 500;
