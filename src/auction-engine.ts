// ── Auction Engine ──
// Implements a second-price sealed-bid auction.

import { AdSlot, AuctionContext, AuctionResult, BidStrategy } from "./types";
import { PacingManager } from "./pacing-manager";

export class AuctionEngine {
  private strategies: BidStrategy[];
  private pacing: PacingManager;
  private winCounts: Map<string, number> = new Map();
  private totalClearing = 0;
  private auctionsRun = 0;

  constructor(strategies: BidStrategy[], pacing: PacingManager) {
    this.strategies = strategies;
    this.pacing = pacing;
    strategies.forEach((s) => this.winCounts.set(s.name, 0));
  }

  /** Run a single auction for a given slot and round */
  runAuction(slot: AdSlot, round: number, totalRounds: number): AuctionResult {
    const bids: Record<string, number> = {};

    for (const strategy of this.strategies) {
      if (!this.pacing.isEligible(strategy, round)) continue;

      const ctx: AuctionContext = {
        round,
        totalRounds,
        slot,
        remainingBudget: this.pacing.remaining(strategy),
        currentWinRate: this.getWinRate(strategy.name),
        avgClearingPrice: this.auctionsRun > 0 ? this.totalClearing / this.auctionsRun : slot.floorPrice,
      };

      const bidAmount = strategy.bid(ctx);

      // Only accept bids at or above floor price
      if (bidAmount >= slot.floorPrice && bidAmount <= this.pacing.remaining(strategy)) {
        bids[strategy.name] = parseFloat(bidAmount.toFixed(4));
      }
    }

    this.auctionsRun++;

    // Determine winner (highest bid, clearing at second price)
    const entries = Object.entries(bids).sort((a, b) => b[1] - a[1]);

    if (entries.length === 0) {
      return { round, slot, winner: null, winningBid: 0, clearingPrice: 0, bids };
    }

    const [winnerName, winningBid] = entries[0];
    const clearingPrice = entries.length > 1
      ? Math.max(entries[1][1], slot.floorPrice)
      : slot.floorPrice;

    // Record
    this.pacing.recordSpend(winnerName, clearingPrice);
    this.winCounts.set(winnerName, (this.winCounts.get(winnerName) ?? 0) + 1);
    this.totalClearing += clearingPrice;

    return { round, slot, winner: winnerName, winningBid, clearingPrice, bids };
  }

  private getWinRate(strategyName: string): number {
    if (this.auctionsRun === 0) return 0;
    return (this.winCounts.get(strategyName) ?? 0) / this.auctionsRun;
  }
}
