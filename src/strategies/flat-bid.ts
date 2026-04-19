// ── Flat Bid Strategy ──
// Always bids a fixed CPM above the floor price.

import { BidStrategy, AuctionContext } from "../types";

export function createFlatBidStrategy(budget: number, multiplier = 1.5): BidStrategy {
  return {
    name: "flat-bid",
    budget,
    bid(ctx: AuctionContext): number {
      return ctx.slot.floorPrice * multiplier;
    },
  };
}
