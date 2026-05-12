import { MetricCard } from "../atoms/MetricCard";
import type { RenewalRiskResponse } from "../../types/renewalRisk";

interface RiskSummaryGridProps {
  data: RenewalRiskResponse | null;
  loading: boolean;
}

function formatCalculatedAt(calculatedAt?: string, loading?: boolean) {
  if (!calculatedAt) {
    return loading ? "Calculating..." : "—";
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(calculatedAt));
}

export function RiskSummaryGrid({ data, loading }: RiskSummaryGridProps) {
  return (
    <div className="mb-6 grid gap-4 md:grid-cols-4">
      <MetricCard
        label="Calculated at"
        value={formatCalculatedAt(data?.calculatedAt, loading)}
        valueClassName="text-slate-900"
      />
      <MetricCard label="High risk" value={data?.riskTiers.high ?? 0} valueClassName="text-red-700" />
      <MetricCard
        label="Medium risk"
        value={data?.riskTiers.medium ?? 0}
        valueClassName="text-yellow-700"
      />
      <MetricCard label="Low risk" value={data?.riskTiers.low ?? 0} valueClassName="text-green-700" />
    </div>
  );
}
