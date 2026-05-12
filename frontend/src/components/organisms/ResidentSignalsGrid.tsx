import { ResidentRiskCard } from "../molecules/ResidentRiskCard";
import type { ResidentRiskResult } from "../../types/renewalRisk";

interface ResidentSignalsGridProps {
  residents: ResidentRiskResult[];
}

export function ResidentSignalsGrid({ residents }: ResidentSignalsGridProps) {
  return (
    <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="text-base font-semibold text-slate-900">Signal details</h3>
      <p className="mt-1 text-sm text-slate-500">
        Each resident includes the signals used in the score calculation.
      </p>
      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {residents.map((resident) => (
          <ResidentRiskCard key={`${resident.residentId}-signals`} resident={resident} />
        ))}
      </div>
    </div>
  );
}
