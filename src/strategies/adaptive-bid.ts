// ── Adaptive Bid Strategy ──
// Adjusts bids based on current win rate and remaining budget.
// Bids more aggressively when win rate is low, conservatively when high.

import { BidStrategy, AuctionContext } from "../types";

export function createAdaptiveBidStrategy(budget: number): BidStrategy {
  return {
    name: "adaptive-bid",
    budget,
    bid(ctx: AuctionContext): number {
      const progressFraction = ctx.round / ctx.totalRounds;

      // Target win rate of ~40%
      const targetWinRate = 0.4;
      const winRateDelta = targetWinRate - ctx.currentWinRate;

      // Base bid around the average clearing price
      let baseBid = ctx.avgClearingPrice > 0
        ? ctx.avgClearingPrice
        : ctx.slot.floorPrice * 1.3;

      // Adjust: bid up if under-winning, bid down if over-winning
      const adjustment = 1 + winRateDelta * 2;
      baseBid *= Math.max(0.5, Math.min(2.5, adjustment));

      // Late-game: if budget is leftover, bid more aggressively
      if (progressFraction > 0.7) {
        const budgetUtil = 1 - (ctx.remainingBudget / budget);
        if (budgetUtil < progressFraction - 0.1) {
          baseBid *= 1.3; // Spend remaining budget
        }
      }

      // Viewability premium
      if (ctx.slot.viewability > 0.8) {
        baseBid *= 1.15;
      }

      return Math.max(ctx.slot.floorPrice, baseBid);
    },
  };
}
