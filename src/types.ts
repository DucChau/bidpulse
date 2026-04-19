// ── Core Types ──

export interface AdSlot {
  id: string;
  category: string;
  floorPrice: number;       // minimum CPM in dollars
  viewability: number;      // 0.0 – 1.0
  position: "above-fold" | "below-fold" | "sidebar";
}

export interface AuctionContext {
  round: number;
  totalRounds: number;
  slot: AdSlot;
  remainingBudget: number;
  currentWinRate: number;
  avgClearingPrice: number;
}

export interface BidStrategy {
  name: string;
  budget: number;
  bid(ctx: AuctionContext): number;
}

export interface AuctionResult {
  round: number;
  slot: AdSlot;
  winner: string | null;
  winningBid: number;
  clearingPrice: number;     // second-price
  bids: Record<string, number>;
}

export interface StrategyStats {
  name: string;
  wins: number;
  totalSpent: number;
  totalBid: number;
  bidsPlaced: number;
  budget: number;
  winsByCategory: Record<string, number>;
}

export interface SimulationConfig {
  totalRounds: number;
  inventorySize: number;
  defaultBudget: number;
}
