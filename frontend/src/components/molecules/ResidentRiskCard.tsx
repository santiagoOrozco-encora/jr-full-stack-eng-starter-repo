import { RiskTierBadge } from "../atoms/RiskTierBadge";
import type { ResidentRiskResult } from "../../types/renewalRisk";

interface ResidentRiskCardProps {
  resident: ResidentRiskResult;
}

export function ResidentRiskCard({ resident }: ResidentRiskCardProps) {
  return (
    <div className="rounded-lg border border-slate-200 p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-medium text-slate-900">{resident.name}</p>
          <p className="text-sm text-slate-500">Unit {resident.unitNumber}</p>
        </div>
        <RiskTierBadge tier={resident.riskTier} />
      </div>
      <dl className="mt-4 space-y-2 text-sm text-slate-600">
        <div className="flex justify-between gap-4">
          <dt>Payment delinquent</dt>
          <dd className="font-medium text-slate-900">
            {resident.signals.paymentHistoryDelinquent ? "Yes" : "No"}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt>Renewal offer</dt>
          <dd className="font-medium text-slate-900">
            {resident.signals.noRenewalOfferYet ? "No" : "Yes"}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt>Days to expiry</dt>
          <dd className="font-medium text-slate-900">{resident.signals.daysToExpiryDays}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt>Rent growth above market</dt>
          <dd className="font-medium text-slate-900">
            {resident.signals.rentGrowthAboveMarket ? "Yes" : "No"}
          </dd>
        </div>
      </dl>
    </div>
  );
}
