import { RiskTierBadge } from "../atoms/RiskTierBadge";
import type { ResidentRiskResult } from "../../types/renewalRisk";

export type RenewalEventStatus =
  | { state: "idle" }
  | { state: "loading" }
  | { state: "success"; message: string }
  | { state: "error"; message: string };

interface ResidentRiskRowProps {
  resident: ResidentRiskResult;
  isExpanded: boolean;
  onToggle: (residentId: string) => void;
  onTriggerRenewal: (resident: ResidentRiskResult) => void;
  renewalEventStatus: RenewalEventStatus;
}

function statusToneClassName(status: RenewalEventStatus) {
  if (status.state === "success") {
    return "text-emerald-700";
  }

  if (status.state === "error") {
    return "text-red-700";
  }

  if (status.state === "loading") {
    return "text-slate-500";
  }

  return "text-slate-400";
}

export function ResidentRiskRow({
  resident,
  isExpanded,
  onToggle,
  onTriggerRenewal,
  renewalEventStatus,
}: ResidentRiskRowProps) {
  return (
    <>
      <tr className="hover:bg-slate-50">
        <td className="px-6 py-4 align-top">
          <div className="font-medium text-slate-900">{resident.name}</div>
          <div className="text-sm text-slate-500">{resident.residentId}</div>
        </td>
        <td className="px-6 py-4 align-top text-sm text-slate-700">{resident.unitNumber}</td>
        <td className="px-6 py-4 align-top text-sm text-slate-700">{resident.daysToExpiry}</td>
        <td className="px-6 py-4 align-top text-sm font-semibold text-slate-900">
          {resident.riskScore}
        </td>
        <td className="px-6 py-4 align-top">
          <RiskTierBadge tier={resident.riskTier} />
        </td>
        <td className="px-6 py-4 align-top text-right">
          <div className="flex flex-col items-end gap-2">
            <button
              type="button"
              onClick={() => onTriggerRenewal(resident)}
              disabled={renewalEventStatus.state === "loading"}
              className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {renewalEventStatus.state === "loading" ? "Sending..." : "Trigger Renewal Event"}
            </button>
            <button
              type="button"
              onClick={() => onToggle(resident.residentId)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-100"
            >
              {isExpanded ? "Hide signals" : "Show signals"}
            </button>
            {renewalEventStatus.state !== "idle" && (
              <span
                aria-live="polite"
                className={`text-[11px] font-medium ${statusToneClassName(renewalEventStatus)}`}
              >
                {renewalEventStatus.state === "success" && renewalEventStatus.message}
                {renewalEventStatus.state === "error" && renewalEventStatus.message}
                {renewalEventStatus.state === "loading" && "Sending event to RMS..."}
              </span>
            )}
          </div>
        </td>
      </tr>
      {isExpanded && (
        <tr className="bg-slate-50/80">
          <td colSpan={6} className="px-6 py-4">
            <div className="grid gap-3 text-sm text-slate-700 md:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-lg border border-slate-200 bg-white p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Payment delinquent
                </p>
                <p className="mt-1 font-medium text-slate-900">
                  {resident.signals.paymentHistoryDelinquent ? "Yes" : "No"}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Renewal offer
                </p>
                <p className="mt-1 font-medium text-slate-900">
                  {resident.signals.noRenewalOfferYet ? "No" : "Yes"}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Days to expiry
                </p>
                <p className="mt-1 font-medium text-slate-900">
                  {resident.signals.daysToExpiryDays}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Rent growth above market
                </p>
                <p className="mt-1 font-medium text-slate-900">
                  {resident.signals.rentGrowthAboveMarket ? "Yes" : "No"}
                </p>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
