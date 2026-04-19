// ── BidPulse Entry Point ──

import { SimulationConfig } from "./types";
import { generateInventory } from "./inventory";
import { PacingManager } from "./pacing-manager";
import { AuctionEngine } from "./auction-engine";
import { Analytics } from "./analytics";
import { createFlatBidStrategy } from "./strategies/flat-bid";
import { createAdaptiveBidStrategy } from "./strategies/adaptive-bid";
import { createRandomBidStrategy } from "./strategies/random-bid";
import { pick } from "./utils";

function main(): void {
  // ── Configuration ──
  const config: SimulationConfig = {
    totalRounds: 5000,
    inventorySize: 50,
    defaultBudget: 500,
  };

  console.log("🎯 BidPulse — Starting simulation...\n");

  // ── Generate Inventory ──
  const inventory = generateInventory(config.inventorySize);
  console.log(`  📦 Generated ${inventory.length} ad slots`);

  // ── Register Strategies ──
  const strategies = [
    createFlatBidStrategy(config.defaultBudget),
    createAdaptiveBidStrategy(config.defaultBudget),
    createRandomBidStrategy(config.defaultBudget),
  ];
  console.log(`  🧠 Registered ${strategies.length} bid strategies`);

  // ── Initialize Systems ──
  const pacing = new PacingManager(config);
  strategies.forEach((s) => pacing.register(s));

  const engine = new AuctionEngine(strategies, pacing);
  const analytics = new Analytics(strategies);

  console.log(`  ⚡ Running ${config.totalRounds.toLocaleString()} auction rounds...\n`);

  // ── Simulation Loop ──
  for (let round = 1; round <= config.totalRounds; round++) {
    const slot = pick(inventory);
    const result = engine.runAuction(slot, round, config.totalRounds);
    analytics.record(result);
  }

  // ── Report ──
  analytics.printReport();
}

main();
