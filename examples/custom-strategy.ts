// ── Example: Custom Strategy ──
// This file shows how to create your own bid strategy for BidPulse.
//
// To use it, import and add it to the strategies array in src/index.ts:
//
//   import { createViewabilityHunterStrategy } from "../examples/custom-strategy";
//   const strategies = [
//     createViewabilityHunterStrategy(500),
//     // ...other strategies
//   ];

import { BidStrategy, AuctionContext } from "../src/types";

/**
 * Viewability Hunter — only competes aggressively on high-viewability,
 * above-the-fold placements. Ignores low-quality inventory entirely.
 */
export function createViewabilityHunterStrategy(budget: number): BidStrategy {
  return {
    name: "viewability-hunter",
    budget,
    bid(ctx: AuctionContext): number {
      // Skip low-viewability or below-fold slots
      if (ctx.slot.viewability < 0.7 || ctx.slot.position === "below-fold") {
        return 0; // No bid — will be filtered by floor price check
      }

      // Premium bid for above-fold, high-viewability
      let multiplier = 1.8;

      if (ctx.slot.position === "above-fold" && ctx.slot.viewability > 0.9) {
        multiplier = 2.5;
      }

      // Budget conservation in late rounds
      const progress = ctx.round / ctx.totalRounds;
      if (progress > 0.8 && ctx.remainingBudget < budget * 0.15) {
        multiplier *= 0.7;
      }

      return ctx.slot.floorPrice * multiplier;
    },
  };
}
