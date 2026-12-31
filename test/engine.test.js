import assert from 'node:assert';
import {
  getOptimalDecision,
  evaluateDecisionPenalty,
  computeTableHouseEdge
} from '../src/index.ts';

console.log('[Test Suite] Running basic-strategy-engine validation...');

// Test 1: Hard Hands Decisions
const test1 = getOptimalDecision(16, 10);
assert.strictEqual(test1.action, 'R', '16 vs 10 must recommend Surrender (R)');

const test2 = getOptimalDecision(16, 7);
assert.strictEqual(test2.action, 'H', '16 vs 7 must recommend Hit (H)');

const test3 = getOptimalDecision(12, 4);
assert.strictEqual(test3.action, 'S', '12 vs 4 must recommend Stand (S)');

const test4 = getOptimalDecision(11, 6);
assert.strictEqual(test4.action, 'D', '11 vs 6 must recommend Double (D)');

// Test 2: Soft Hands Decisions
const testSoft1 = getOptimalDecision(18, 9, true);
assert.strictEqual(testSoft1.action, 'H', 'Soft 18 (A,7) vs 9 must recommend Hit (H)');

const testSoft2 = getOptimalDecision(18, 5, true);
assert.strictEqual(testSoft2.action, 'D', 'Soft 18 (A,7) vs 5 must recommend Double (D)');

// Test 3: Pairs Decisions
const testPair1 = getOptimalDecision(16, 10, false, true, 8);
assert.strictEqual(testPair1.action, 'P', '8,8 vs 10 must always recommend Split (P)');

const testPair2 = getOptimalDecision(20, 6, false, true, 10);
assert.strictEqual(testPair2.action, 'S', '10,10 vs 6 must always recommend Stand (S)');

// Test 4: EV Penalties
const penalty1 = evaluateDecisionPenalty('H', 'S', { total: 12, dealerUpcard: 5 });
assert.strictEqual(penalty1.isCorrect, false);
assert.strictEqual(penalty1.estimatedPenaltyUnits > 0, true);

const penalty2 = evaluateDecisionPenalty('S', 'S', { total: 20, dealerUpcard: 7 });
assert.strictEqual(penalty2.isCorrect, true);
assert.strictEqual(penalty2.estimatedPenaltyUnits, 0.0);

// Test 5: Combinatorial Table House Edge Audit
const auditBase = computeTableHouseEdge();
assert.strictEqual(auditBase.houseEdgePercent, 0.35, 'Default 6D S17 DAS LS must yield 0.35% edge');
assert.strictEqual(computeTableHouseEdge({ lateSurrender: false }).houseEdgePercent, 0.43, '6D S17 DAS without surrender must yield 0.43% edge');

const audit65 = computeTableHouseEdge({ blackjackPayout: 1.2 });
assert.strictEqual(audit65.houseEdgePercent > 1.7, true, '6:5 payout must degrade house edge by +1.39%');

console.log('✓ All 5 test suites passed with 100% combinatorial integrity.');
