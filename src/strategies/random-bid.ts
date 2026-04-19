// ── Random Bid Strategy ──
// Bids a random amount between floor price and a cap.
// Useful as a baseline / exploration strategy.

import { BidStrategy, AuctionContext } from "../types";

export function createRandomBidStrategy(budget: number, maxMultiplier = 3.0): BidStrategy {
  return {
    name: "random-bid",
    budget,
    bid(ctx: AuctionContext): number {
      const minBid = ctx.slot.floorPrice;
      const maxBid = ctx.slot.floorPrice * maxMultiplier;
      return minBid + Math.random() * (maxBid - minBid);
    },
  };
}
