export interface ResidentRiskData {
  residentId: string;
  leaseId: string;
  firstName: string;
  lastName: string;
  unitId: string;
  unitNumber: string;
  leaseEndDate: Date;
  monthlyRent: number;
  marketRent: number;
  daysToExpiry: number;
  isDelinquent: boolean;
  hasRenewalOffer: boolean;
}

export interface RiskSignals {
  daysToExpiryScore: number;
  delinquencyScore: number;
  noOfferScore: number;
  rentGapScore: number;
  daysToExpiry: number;
  isDelinquent: boolean;
  hasRenewalOffer: boolean;
  rentGapPct: number;
}

export interface ResidentRiskResult {
  residentId: string;
  name: string;
  unitId: string;
  unitNumber: string;
  riskScore: number;
  riskTier: "high" | "medium" | "low";
  daysToExpiry: number;
  signals: {
    daysToExpiryDays: number;
    paymentHistoryDelinquent: boolean;
    noRenewalOfferYet: boolean;
    rentGrowthAboveMarket: boolean;
  };
}

export function calculateDaysToExpirySignal(daysToExpiry: number): number {
  if (daysToExpiry <= 90) return 100;
  if (daysToExpiry <= 180) return 50;
  return 10;
}

export function calculateDelinquencySignal(isDelinquent: boolean): number {
  return isDelinquent ? 100 : 0;
}

export function calculateNoOfferSignal(hasRenewalOffer: boolean): number {
  return hasRenewalOffer ? 0 : 100;
}

export function calculateRentGapPct(marketRent: number, monthlyRent: number): number {
  return ((marketRent - monthlyRent) / monthlyRent) * 100;
}

export function calculateRentGapSignal(marketRent: number, monthlyRent: number): number {
  const gapPct = calculateRentGapPct(marketRent, monthlyRent);
  if (gapPct >= 10) return 100;
  if (gapPct >= 5) return 50;
  return 0;
}

export function calculateSignals(resident: ResidentRiskData): RiskSignals {
  return {
    daysToExpiryScore: calculateDaysToExpirySignal(resident.daysToExpiry),
    delinquencyScore: calculateDelinquencySignal(resident.isDelinquent),
    noOfferScore: calculateNoOfferSignal(resident.hasRenewalOffer),
    rentGapScore: calculateRentGapSignal(resident.marketRent, resident.monthlyRent),
    daysToExpiry: resident.daysToExpiry,
    isDelinquent: resident.isDelinquent,
    hasRenewalOffer: resident.hasRenewalOffer,
    rentGapPct: calculateRentGapPct(resident.marketRent, resident.monthlyRent),
  };
}

export function calculateBaseScore(signals: RiskSignals): number {
  return (
    signals.daysToExpiryScore * 0.4 +
    signals.delinquencyScore * 0.25 +
    signals.noOfferScore * 0.2 +
    signals.rentGapScore * 0.15
  );
}

export function applyInteractionBonuses(baseScore: number, signals: RiskSignals): number {
  let score = baseScore;
  let bonusApplied = 0;

  if (signals.isDelinquent && !signals.hasRenewalOffer) {
    bonusApplied += 10;
  }

  if (signals.daysToExpiry <= 30 && signals.rentGapScore === 100) {
    bonusApplied += 15;
  }

  if (signals.isDelinquent && signals.daysToExpiry <= 60) {
    bonusApplied += 10;
  }

  score += bonusApplied;
  return Math.min(score, 100);
}

export function getRiskTier(score: number): "high" | "medium" | "low" {
  if (score >= 70) return "high";
  if (score >= 40) return "medium";
  return "low";
}

export function isValidUUID(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}