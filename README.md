# @blackjackmath/basic-strategy-engine

[![npm version](https://img.shields.io/badge/version-1.0.0-blue.svg)](https://github.com/blackjackmath-research/basic-strategy-engine)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](https://opensource.org/licenses/MIT)
[![Portal: blackjackmath.org](https://img.shields.io/badge/Portal-blackjackmath.org-00E5FF.svg)](https://blackjackmath.org)

Zero-dependency TypeScript/JavaScript library implementing Baldwin, Cantey, Herbert & Maisel (JASA 1956) and Peter Griffin (1979) combinatorial decision trees, expected value ($\mathbb{E}[X]$) error penalties, and table house edge permutation audits for finite multi-deck Blackjack.

---

## 📦 Features

- **Combinatorial Decision Matrix**: Full backward induction lookup tables for Hard totals (8–17), Soft hands (13–20), and Pair splits across all dealer upcards.
- **Rule Permutation Auditor**: Griffin marginal delta modeling across deck counts (1, 2, 4, 6, 8), S17 vs H17, 3:2 vs 6:5 payouts, DAS, doubling constraints, and surrender.
- **Real-Time EV Penalty Quantification**: Computes exact mathematical loss in units for suboptimal decisions against any dealer upcard.
- **Zero Runtime Dependencies**: Pure TypeScript ESM, lightweight, 100% deterministic client execution.

---

## 🚀 Installation & Usage

```bash
npm install github:blackjackmath-research/basic-strategy-engine
```

```typescript
import {
  getOptimalDecision,
  evaluateDecisionPenalty,
  computeTableHouseEdge
} from '@blackjackmath/basic-strategy-engine';

// 1. Evaluate player decision
const decision = getOptimalDecision(16, 10);
console.log(decision);
// Output: { action: 'R', name: 'SURRENDER' }

// 2. Quantify error penalty
const penalty = evaluateDecisionPenalty('H', decision.action, { total: 16, dealerUpcard: 10 });
console.log(penalty);
// Output: { isCorrect: false, estimatedPenaltyUnits: 0.035 }

// 3. Audit casino table rules
const audit = computeTableHouseEdge({
  decks: 6,
  dealerHitsSoft17: true,       // H17 (+0.22%)
  blackjackPayout: 1.2,        // 6:5 (+1.39%)
  doubleAfterSplit: false       // NDAS (+0.14%)
});                             // Late surrender is on by default (-0.08%)

console.log(`House Edge: ${audit.houseEdgePercent}%`);
// Output: House Edge: 2.1%
```

---

## 📚 Mathematical Formulation

The baseline house advantage for a standard 6-deck shoe with S17 and DAS, without surrender, is anchored at $0.43\%$. The total house edge under arbitrary casino rule sets is modeled as:

$$\text{House Edge} = \text{Base}_{0.43\%} + \sum_{i} \Delta r_i$$

Where marginal rule shifts $\Delta r_i$ follow Peter Griffin's combinatorial approximations:
- **6:5 Natural Payout**: $+1.39\%$
- **Dealer Hits Soft 17 (H17)**: $+0.22\%$
- **No Double After Split (NDAS)**: $+0.14\%$
- **Single Deck vs 6 Decks**: $-0.47\%$
- **Late Surrender (LS)**: $-0.08\%$

---

## 🏛️ Affiliation & Interactive Tools

Part of the open-access quantitative suite developed by the **BlackjackMath Research Group** at the **Applied Probability Institute**.

- **Interactive Strategy Trainer**: [blackjackmath.org/en/tools/strategy-trainer/](https://blackjackmath.org/en/tools/strategy-trainer/)
- **Live House Edge Calculator**: [blackjackmath.org/en/tools/house-edge-calculator/](https://blackjackmath.org/en/tools/house-edge-calculator/)

---

## License

MIT © [BlackjackMath Research Group](https://blackjackmath.org)
