# 🎯 BidPulse

**Real-time ad auction simulator with pluggable bid strategies and spend analytics for programmatic advertising experimentation.**

[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

## Overview

BidPulse is a self-contained TypeScript simulation engine that models real-time bidding (RTB) auctions used in programmatic advertising. It lets you define custom **bid strategies**, run thousands of auctions against configurable **ad slot inventories**, and analyze **spend efficiency**, **win rates**, and **budget pacing** — all locally, with zero external dependencies beyond Node.js.

Whether you're studying ad tech mechanics, prototyping a bidding algorithm, or teaching yourself how DSPs (Demand-Side Platforms) work, BidPulse gives you a fast feedback loop.

## Why BidPulse?

- 🧠 **Pluggable Strategies** — Implement the `BidStrategy` interface to test any bidding logic (flat, adaptive, ML-scored)
- 📊 **Built-in Analytics** — Win rate, average CPM, budget utilization, pacing curves emitted as JSON
- ⚡ **Fast Simulation** — Run 10,000 auctions in under a second
- 🔌 **Extensible Inventory** — Define ad slots with floor prices, categories, viewability scores
- 🏗️ **Clean Architecture** — Domain-driven, fully typed, easy to read and modify

## Architecture

```mermaid
flowchart TD
    subgraph Config
        INV[Inventory Pool<br/>Ad Slots + Floor Prices]
        STR[Strategy Registry<br/>Pluggable Bid Strategies]
        SIM[Simulation Config<br/>Rounds / Budget / Pacing]
    end

    subgraph Engine
        AE[Auction Engine<br/>Second-Price Sealed Bid]
        PM[Pacing Manager<br/>Budget Distribution]
        SC[Scoring Pipeline<br/>Bid Evaluation]
    end

    subgraph Output
        AN[Analytics Collector<br/>Win Rate / CPM / Spend]
        RP[Report Generator<br/>JSON + Console Summary]
    end

    INV --> AE
    STR --> SC
    SIM --> PM
    PM --> AE
    AE --> SC
    SC --> AE
    AE --> AN
    AN --> RP
```

## How It Works

1. **Inventory Generation** — A pool of ad slots is created with randomized floor prices, IAB categories, and viewability scores.
2. **Strategy Registration** — One or more `BidStrategy` implementations are registered. Each receives auction context and returns a bid amount.
3. **Auction Loop** — For each round, a random ad slot is drawn. All strategies submit sealed bids. The highest bidder wins at the **second-highest price** (second-price auction).
4. **Pacing** — Each strategy has a budget. The `PacingManager` throttles bid eligibility to spread spend across the simulation window.
5. **Analytics** — Every auction result is recorded. At the end, a report summarizes win rates, average CPMs, total spend, and budget efficiency per strategy.

## Project Structure

```
bidpulse/
├── src/
│   ├── index.ts              # Entry point — run the simulation
│   ├── types.ts              # Core type definitions
│   ├── auction-engine.ts     # Second-price auction logic
│   ├── pacing-manager.ts     # Budget pacing across rounds
│   ├── inventory.ts          # Ad slot inventory generator
│   ├── analytics.ts          # Metrics collection & reporting
│   ├── strategies/
│   │   ├── flat-bid.ts       # Fixed CPM strategy
│   │   ├── adaptive-bid.ts   # Win-rate responsive strategy
│   │   └── random-bid.ts     # Random exploration strategy
│   └── utils.ts              # Helpers (random, formatting)
├── examples/
│   └── custom-strategy.ts    # Example: build your own strategy
├── package.json
├── tsconfig.json
└── README.md
```

## Setup

```bash
# Clone
git clone https://github.com/DucChau/bidpulse.git
cd bidpulse

# Install dependencies
npm install

# Build
npm run build

# Run simulation
npm start
```

## Example Output

```
═══════════════════════════════════════════════
  BidPulse — Ad Auction Simulation Report
═══════════════════════════════════════════════

Simulation: 5000 rounds | 3 strategies | 50 ad slots

┌──────────────┬──────────┬────────────┬──────────┬───────────────┐
│ Strategy     │ Wins     │ Win Rate   │ Avg CPM  │ Budget Used   │
├──────────────┼──────────┼────────────┼──────────┼───────────────┤
│ adaptive-bid │ 2,341    │ 46.8%      │ $3.42    │ 87.2%         │
│ flat-bid     │ 1,629    │ 32.6%      │ $4.00    │ 94.1%         │
│ random-bid   │ 1,030    │ 20.6%      │ $3.87    │ 62.5%         │
└──────────────┴──────────┴────────────┴──────────┴───────────────┘

Top category: IAB-12 (Technology) — 847 impressions
Avg floor price: $1.82 | Avg clearing price: $3.21
```

## Custom Strategies

Implement the `BidStrategy` interface:

```typescript
import { BidStrategy, AuctionContext } from "../types";

export const myStrategy: BidStrategy = {
  name: "my-smart-bid",
  budget: 500,
  bid(ctx: AuctionContext): number {
    // Bid higher on high-viewability slots
    if (ctx.slot.viewability > 0.8) {
      return ctx.slot.floorPrice * 2.5;
    }
    return ctx.slot.floorPrice * 1.2;
  },
};
```

See `examples/custom-strategy.ts` for a full walkthrough.

## Configuration

Edit `src/index.ts` to tweak:

| Parameter        | Default | Description                        |
|------------------|---------|------------------------------------|
| `totalRounds`    | 5000    | Number of auction rounds           |
| `inventorySize`  | 50      | Number of unique ad slots          |
| `defaultBudget`  | 500     | Starting budget per strategy ($)   |

## Future Improvements

- 📈 HTML report with interactive charts
- 🤖 Reinforcement learning bid strategy
- 🌐 Multi-exchange simulation (header bidding)
- 💾 SQLite persistence for historical run comparison
- 🔄 Real-time WebSocket dashboard

---

*Scheduled and generated by [hellohaven.ai](https://hellohaven.ai)*
