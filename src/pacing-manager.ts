// ── Pacing Manager ──
// Ensures strategies don't blow their budget early.

import { BidStrategy, SimulationConfig } from "./types";

export class PacingManager {
  private spent: Map<string, number> = new Map();
  private config: SimulationConfig;

  constructor(config: SimulationConfig) {
    this.config = config;
  }

  /** Initialize tracking for a strategy */
  register(strategy: BidStrategy): void {
    this.spent.set(strategy.name, 0);
  }

  /** Record spend after a win */
  recordSpend(strategyName: string, amount: number): void {
    const current = this.spent.get(strategyName) ?? 0;
    this.spent.set(strategyName, current + amount);
  }

  /** Get remaining budget */
  remaining(strategy: BidStrategy): number {
    const spent = this.spent.get(strategy.name) ?? 0;
    return Math.max(0, strategy.budget - spent);
  }

  /** Check if a strategy is eligible to bid this round (pacing gate) */
  isEligible(strategy: BidStrategy, currentRound: number): boolean {
    const remaining = this.remaining(strategy);
    if (remaining <= 0) return false;

    // Linear pacing: expected spend fraction vs actual
    const progressFraction = currentRound / this.config.totalRounds;
    const spentFraction = (this.spent.get(strategy.name) ?? 0) / strategy.budget;

    // Allow bidding if we're under-pacing or within 20% tolerance
    return spentFraction <= progressFraction + 0.2;
  }

  getSpent(strategyName: string): number {
    return this.spent.get(strategyName) ?? 0;
  }
}
