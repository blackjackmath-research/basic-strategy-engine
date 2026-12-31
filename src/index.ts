/**
 * @blackjackmath/basic-strategy-engine
 * Deterministic Combinatorial Basic Strategy & EV Evaluator for Blackjack
 * Applied Probability Institute / BlackjackMath Research Group
 */

export type Action = 'H' | 'S' | 'D' | 'P' | 'R';

export interface HandEvaluation {
  optimalAction: Action;
  actionName: string;
  isPair: boolean;
  isSoft: boolean;
  total: number;
  dealerCard: string;
}

export interface RuleConfiguration {
  decks: 1 | 2 | 4 | 6 | 8;
  dealerHitsSoft17: boolean;      // H17 vs S17
  blackjackPayout: 1.5 | 1.2 | 1.0; // 3:2 (1.5) vs 6:5 (1.2) vs 1:1 (1.0)
  doubleAfterSplit: boolean;      // DAS vs NDAS
  doubleRange: 'any' | '9-11' | '10-11';
  lateSurrender: boolean;
  resplitAces: boolean;
  dealerPeek: boolean;            // US Peek vs European ENHC
}

export const DEFAULT_RULES: RuleConfiguration = {
  decks: 6,
  dealerHitsSoft17: false,
  blackjackPayout: 1.5,
  doubleAfterSplit: true,
  doubleRange: 'any',
  lateSurrender: true,
  resplitAces: false,
  dealerPeek: true
};

// Pre-compiled 6-Deck S17 DAS LS Optimal Matrix (Baldwin / Thorp / Griffin standard)
export const HARD_MATRIX: Record<number, Record<number, Action>> = {
  8:  { 2:'H', 3:'H', 4:'H', 5:'H', 6:'H', 7:'H', 8:'H', 9:'H', 10:'H', 11:'H' },
  9:  { 2:'H', 3:'D', 4:'D', 5:'D', 6:'D', 7:'H', 8:'H', 9:'H', 10:'H', 11:'H' },
  10: { 2:'D', 3:'D', 4:'D', 5:'D', 6:'D', 7:'D', 8:'D', 9:'D', 10:'H', 11:'H' },
  11: { 2:'D', 3:'D', 4:'D', 5:'D', 6:'D', 7:'D', 8:'D', 9:'D', 10:'D', 11:'D' },
  12: { 2:'H', 3:'H', 4:'S', 5:'S', 6:'S', 7:'H', 8:'H', 9:'H', 10:'H', 11:'H' },
  13: { 2:'S', 3:'S', 4:'S', 5:'S', 6:'S', 7:'H', 8:'H', 9:'H', 10:'H', 11:'H' },
  14: { 2:'S', 3:'S', 4:'S', 5:'S', 6:'S', 7:'H', 8:'H', 9:'H', 10:'H', 11:'H' },
  15: { 2:'S', 3:'S', 4:'S', 5:'S', 6:'S', 7:'H', 8:'H', 9:'H', 10:'R', 11:'H' },
  16: { 2:'S', 3:'S', 4:'S', 5:'S', 6:'S', 7:'H', 8:'H', 9:'R', 10:'R', 11:'R' },
  17: { 2:'S', 3:'S', 4:'S', 5:'S', 6:'S', 7:'S', 8:'S', 9:'S', 10:'S', 11:'S' }
};

export const SOFT_MATRIX: Record<number, Record<number, Action>> = {
  13: { 2:'H', 3:'H', 4:'H', 5:'D', 6:'D', 7:'H', 8:'H', 9:'H', 10:'H', 11:'H' }, // A,2
  14: { 2:'H', 3:'H', 4:'H', 5:'D', 6:'D', 7:'H', 8:'H', 9:'H', 10:'H', 11:'H' }, // A,3
  15: { 2:'H', 3:'H', 4:'D', 5:'D', 6:'D', 7:'H', 8:'H', 9:'H', 10:'H', 11:'H' }, // A,4
  16: { 2:'H', 3:'H', 4:'D', 5:'D', 6:'D', 7:'H', 8:'H', 9:'H', 10:'H', 11:'H' }, // A,5
  17: { 2:'H', 3:'D', 4:'D', 5:'D', 6:'D', 7:'H', 8:'H', 9:'H', 10:'H', 11:'H' }, // A,6
  18: { 2:'S', 3:'D', 4:'D', 5:'D', 6:'D', 7:'S', 8:'S', 9:'H', 10:'H', 11:'H' }, // A,7
  19: { 2:'S', 3:'S', 4:'S', 5:'S', 6:'S', 7:'S', 8:'S', 9:'S', 10:'S', 11:'S' }, // A,8
  20: { 2:'S', 3:'S', 4:'S', 5:'S', 6:'S', 7:'S', 8:'S', 9:'S', 10:'S', 11:'S' }  // A,9
};

export const PAIR_MATRIX: Record<number, Record<number, Action>> = {
  2:  { 2:'P', 3:'P', 4:'P', 5:'P', 6:'P', 7:'P', 8:'H', 9:'H', 10:'H', 11:'H' },
  3:  { 2:'P', 3:'P', 4:'P', 5:'P', 6:'P', 7:'P', 8:'H', 9:'H', 10:'H', 11:'H' },
  4:  { 2:'H', 3:'H', 4:'H', 5:'P', 6:'P', 7:'H', 8:'H', 9:'H', 10:'H', 11:'H' },
  5:  { 2:'D', 3:'D', 4:'D', 5:'D', 6:'D', 7:'D', 8:'D', 9:'D', 10:'H', 11:'H' },
  6:  { 2:'P', 3:'P', 4:'P', 5:'P', 6:'P', 7:'H', 8:'H', 9:'H', 10:'H', 11:'H' },
  7:  { 2:'P', 3:'P', 4:'P', 5:'P', 6:'P', 7:'P', 8:'H', 9:'H', 10:'H', 11:'H' },
  8:  { 2:'P', 3:'P', 4:'P', 5:'P', 6:'P', 7:'P', 8:'P', 9:'P', 10:'P', 11:'P' },
  9:  { 2:'P', 3:'P', 4:'P', 5:'P', 6:'P', 7:'S', 8:'P', 9:'P', 10:'S', 11:'S' },
  10: { 2:'S', 3:'S', 4:'S', 5:'S', 6:'S', 7:'S', 8:'S', 9:'S', 10:'S', 11:'S' },
  11: { 2:'P', 3:'P', 4:'P', 5:'P', 6:'P', 7:'P', 8:'P', 9:'P', 10:'P', 11:'P' } // A,A
};

export function getOptimalDecision(
  playerTotal: number,
  dealerUpcardValue: number,
  isSoft: boolean = false,
  isPair: boolean = false,
  pairRankValue: number = 0
): { action: Action; name: string } {
  const dVal = dealerUpcardValue === 1 ? 11 : dealerUpcardValue;
  let action: Action = 'H';

  if (isPair && pairRankValue > 0) {
    const pairKey = pairRankValue === 1 ? 11 : pairRankValue;
    action = PAIR_MATRIX[pairKey]?.[dVal] || 'H';
  } else if (isSoft && playerTotal <= 21) {
    action = SOFT_MATRIX[playerTotal]?.[dVal] || (playerTotal >= 19 ? 'S' : 'H');
  } else {
    if (playerTotal >= 17) action = 'S';
    else if (playerTotal <= 8) action = 'H';
    else action = HARD_MATRIX[playerTotal]?.[dVal] || (playerTotal >= 12 ? 'S' : 'H');
  }

  const names: Record<Action, string> = {
    H: 'HIT',
    S: 'STAND',
    D: 'DOUBLE',
    P: 'SPLIT',
    R: 'SURRENDER'
  };

  return { action, name: names[action] };
}

export function evaluateDecisionPenalty(
  selectedAction: Action,
  optimalAction: Action,
  handContext: { total: number; dealerUpcard: number }
): { isCorrect: boolean; estimatedPenaltyUnits: number } {
  if (selectedAction === optimalAction) {
    return { isCorrect: true, estimatedPenaltyUnits: 0.0 };
  }

  let penalty = 0.075;
  if (selectedAction === 'H' && optimalAction === 'S') penalty = 0.124;
  else if (selectedAction === 'S' && optimalAction === 'H') penalty = 0.088;
  else if (selectedAction === 'H' && optimalAction === 'D') penalty = 0.095;
  else if (selectedAction === 'H' && optimalAction === 'R') penalty = 0.035;
  else if (selectedAction === 'S' && optimalAction === 'R') penalty = 0.042;

  return { isCorrect: false, estimatedPenaltyUnits: penalty };
}

export function computeTableHouseEdge(
  rules: Partial<RuleConfiguration> = {},
  wager: { betSize: number; handsPerHour: number } = { betSize: 25, handsPerHour: 80 }
): {
  houseEdgePercent: number;
  playerRtpPercent: number;
  expectedLossPer100: number;
  hourlyDriftDollars: number;
  deltas: Array<{ rule: string; deltaPercent: number }>;
} {
  const r: RuleConfiguration = { ...DEFAULT_RULES, ...rules };

  const deckDeltas: Record<number, number> = { 1: -0.47, 2: -0.19, 4: -0.06, 6: 0.0, 8: 0.02 };
  const dDeck = deckDeltas[r.decks] ?? 0.0;
  const dS17 = r.dealerHitsSoft17 ? 0.22 : 0.0;
  const dPayout = r.blackjackPayout === 1.2 ? 1.39 : r.blackjackPayout === 1.0 ? 2.27 : 0.0;
  const dDas = r.doubleAfterSplit ? 0.0 : 0.14;
  const dDouble = r.doubleRange === '9-11' ? 0.09 : r.doubleRange === '10-11' ? 0.18 : 0.0;
  const dSurr = r.lateSurrender ? -0.08 : 0.0;
  const dRsa = r.resplitAces ? -0.07 : 0.0;
  const dPeek = r.dealerPeek ? 0.0 : 0.11;

  const baseAnchor = 0.43; // 6D, S17, DAS baseline without surrender
  let totalEdge = baseAnchor + dDeck + dS17 + dPayout + dDas + dDouble + dSurr + dRsa + dPeek;
  if (totalEdge < 0.01) totalEdge = 0.01;

  const rtp = 100 - totalEdge;
  const lossPer100 = (totalEdge / 100) * 100;
  const hourlyLoss = (totalEdge / 100) * (wager.betSize * wager.handsPerHour);

  const deltas = [
    { rule: 'Decks count delta', deltaPercent: dDeck },
    { rule: 'Dealer soft 17 (H17 vs S17)', deltaPercent: dS17 },
    { rule: 'Natural blackjack payout', deltaPercent: dPayout },
    { rule: 'Double after split (DAS)', deltaPercent: dDas },
    { rule: 'Doubling hand range restriction', deltaPercent: dDouble },
    { rule: 'Late surrender privilege', deltaPercent: dSurr },
    { rule: 'Resplit Aces (RSA)', deltaPercent: dRsa },
    { rule: 'Dealer hole card peek (US vs ENHC)', deltaPercent: dPeek }
  ];

  return {
    houseEdgePercent: parseFloat(totalEdge.toFixed(3)),
    playerRtpPercent: parseFloat(rtp.toFixed(3)),
    expectedLossPer100: parseFloat(lossPer100.toFixed(2)),
    hourlyDriftDollars: parseFloat(hourlyLoss.toFixed(2)),
    deltas
  };
}
