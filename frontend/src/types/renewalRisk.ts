export interface ResidentRiskSignalBreakdown {
  daysToExpiryDays: number;
  paymentHistoryDelinquent: boolean;
  noRenewalOfferYet: boolean;
  rentGrowthAboveMarket: boolean;
}

export interface ResidentRiskResult {
  residentId: string;
  name: string;
  unitId: string;
  unitNumber: string;
  riskScore: number;
  riskTier: "high" | "medium" | "low";
  daysToExpiry: number;
  signals: ResidentRiskSignalBreakdown;
}

export interface RenewalRiskResponse {
  propertyId: string;
  calculatedAt: string;
  totalResidents: number;
  riskTiers: {
    high: number;
    medium: number;
    low: number;
  };
  residents: ResidentRiskResult[];
}
