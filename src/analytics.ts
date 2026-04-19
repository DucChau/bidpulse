// ── Analytics Collector & Reporter ──

import { AuctionResult, BidStrategy, StrategyStats } from "./types";
import { formatDollars, formatPercent, padRight, padLeft } from "./utils";

export class Analytics {
  private results: AuctionResult[] = [];
  private strategies: BidStrategy[];

  constructor(strategies: BidStrategy[]) {
    this.strategies = strategies;
  }

  record(result: AuctionResult): void {
    this.results.push(result);
  }

  /** Compute per-strategy statistics */
  computeStats(): StrategyStats[] {
    const statsMap = new Map<string, StrategyStats>();

    for (const s of this.strategies) {
      statsMap.set(s.name, {
        name: s.name,
        wins: 0,
        totalSpent: 0,
        totalBid: 0,
        bidsPlaced: 0,
        budget: s.budget,
        winsByCategory: {},
      });
    }

    for (const r of this.results) {
      // Count bids placed
      for (const [name, amount] of Object.entries(r.bids)) {
        const st = statsMap.get(name);
        if (st) {
          st.bidsPlaced++;
          st.totalBid += amount;
        }
      }

      // Count wins
      if (r.winner) {
        const st = statsMap.get(r.winner);
        if (st) {
          st.wins++;
          st.totalSpent += r.clearingPrice;
          const cat = r.slot.category;
          st.winsByCategory[cat] = (st.winsByCategory[cat] ?? 0) + 1;
        }
      }
    }

    return Array.from(statsMap.values());
  }

  /** Print a formatted console report */
  printReport(): void {
    const stats = this.computeStats();
    const totalRounds = this.results.length;
    const totalSlots = new Set(this.results.map((r) => r.slot.id)).size;

    const clearingPrices = this.results
      .filter((r) => r.winner !== null)
      .map((r) => r.clearingPrice);
    const avgClearing = clearingPrices.length > 0
      ? clearingPrices.reduce((a, b) => a + b, 0) / clearingPrices.length
      : 0;
    const avgFloor = this.results.reduce((a, r) => a + r.slot.floorPrice, 0) / totalRounds;

    // Find top category
    const catCount: Record<string, number> = {};
    for (const r of this.results) {
      if (r.winner) {
        catCount[r.slot.category] = (catCount[r.slot.category] ?? 0) + 1;
      }
    }
    const topCat = Object.entries(catCount).sort((a, b) => b[1] - a[1])[0];

    console.log("");
    console.log("═".repeat(55));
    console.log("  BidPulse — Ad Auction Simulation Report");
    console.log("═".repeat(55));
    console.log("");
    console.log(`Simulation: ${totalRounds.toLocaleString()} rounds | ${stats.length} strategies | ${totalSlots} ad slots`);
    console.log("");

    // Table header
    const hdr = [
      padRight("Strategy", 16),
      padLeft("Wins", 8),
      padLeft("Win Rate", 10),
      padLeft("Avg CPM", 10),
      padLeft("Budget Used", 13),
    ];
    console.log("┌" + hdr.map((h) => "─".repeat(h.length)).join("┬") + "┐");
    console.log("│" + hdr.join("│") + "│");
    console.log("├" + hdr.map((h) => "─".repeat(h.length)).join("┼") + "┤");

    for (const s of stats.sort((a, b) => b.wins - a.wins)) {
      const winRate = totalRounds > 0 ? s.wins / totalRounds : 0;
      const avgCpm = s.wins > 0 ? s.totalSpent / s.wins : 0;
      const budgetUsed = s.budget > 0 ? s.totalSpent / s.budget : 0;

      const row = [
        padRight(s.name, 16),
        padLeft(s.wins.toLocaleString(), 8),
        padLeft(formatPercent(winRate), 10),
        padLeft(formatDollars(avgCpm), 10),
        padLeft(formatPercent(budgetUsed), 13),
      ];
      console.log("│" + row.join("│") + "│");
    }

    console.log("└" + hdr.map((h) => "─".repeat(h.length)).join("┴") + "┘");
    console.log("");

    if (topCat) {
      console.log(`Top category: ${topCat[0]} — ${topCat[1].toLocaleString()} impressions`);
    }
    console.log(`Avg floor price: ${formatDollars(avgFloor)} | Avg clearing price: ${formatDollars(avgClearing)}`);
    console.log("");
  }

  /** Export raw JSON for programmatic use */
  toJSON(): object {
    return {
      totalRounds: this.results.length,
      stats: this.computeStats(),
      results: this.results,
    };
  }
}
