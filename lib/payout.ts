export const MIN_STAKE_FCFA = 500;
export const MAX_STAKE_FCFA = 500_000;
export const STEP_FCFA = 500;
export const COMMISSION_RATE = 0.10;

export const PRESET_STAKES_FCFA = [
  500, 1_000, 2_000, 5_000, 10_000, 25_000,
];

export function calculatePayout(stake: number) {
  const safeStake = Number.isFinite(stake) && stake > 0 ? Math.round(stake) : 0;
  const totalPot = safeStake * 2;
  const commissionAmount = Math.round(totalPot * COMMISSION_RATE);
  const netPayout = totalPot - commissionAmount;
  const netProfit = netPayout - safeStake;
  return { stake: safeStake, totalPot, commissionAmount, netPayout, netProfit };
}

export function formatFcfa(value: number): string {
  return new Intl.NumberFormat('fr-FR').format(Math.round(value));
}
