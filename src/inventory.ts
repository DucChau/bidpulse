// ── Inventory Generator ──

import { AdSlot } from "./types";
import { randomFloat, randomInt, pick } from "./utils";

const IAB_CATEGORIES = [
  "IAB-1 (Arts)",
  "IAB-3 (Business)",
  "IAB-5 (Education)",
  "IAB-7 (Health)",
  "IAB-9 (Hobbies)",
  "IAB-12 (Technology)",
  "IAB-13 (Sports)",
  "IAB-17 (Science)",
  "IAB-19 (Travel)",
  "IAB-22 (Shopping)",
];

const POSITIONS: AdSlot["position"][] = ["above-fold", "below-fold", "sidebar"];

export function generateInventory(size: number): AdSlot[] {
  const slots: AdSlot[] = [];
  for (let i = 0; i < size; i++) {
    slots.push({
      id: `slot-${String(i + 1).padStart(3, "0")}`,
      category: pick(IAB_CATEGORIES),
      floorPrice: parseFloat(randomFloat(0.5, 5.0).toFixed(2)),
      viewability: parseFloat(randomFloat(0.3, 1.0).toFixed(2)),
      position: pick(POSITIONS),
    });
  }
  return slots;
}
