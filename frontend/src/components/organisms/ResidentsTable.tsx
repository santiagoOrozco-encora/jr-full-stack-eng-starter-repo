import type { ResidentRiskResult } from "../../types/renewalRisk";
import {
  ResidentRiskRow,
  type RenewalEventStatus,
} from "../molecules/ResidentRiskRow.tsx";

interface ResidentsTableProps {
  residents: ResidentRiskResult[];
  expandedResidentId: string | null;
  onToggleResident: (residentId: string) => void;
  onTriggerRenewal: (resident: ResidentRiskResult) => void;
  renewalEventStatuses: Record<string, RenewalEventStatus>;
}

export function ResidentsTable({
  residents,
  expandedResidentId,
  onToggleResident,
  onTriggerRenewal,
  renewalEventStatuses,
}: ResidentsTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              Resident name
            </th>
            <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              Unit number
            </th>
            <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              Days to expiry
            </th>
            <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              Risk score
            </th>
            <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              Risk tier
            </th>
            <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 bg-white">
          {residents.map((resident) => (
            <ResidentRiskRow
              key={resident.residentId}
              resident={resident}
              isExpanded={expandedResidentId === resident.residentId}
              onToggle={onToggleResident}
              onTriggerRenewal={onTriggerRenewal}
              renewalEventStatus={renewalEventStatuses[resident.residentId] ?? { state: "idle" }}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
