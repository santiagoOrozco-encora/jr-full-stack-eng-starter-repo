interface MetricCardProps {
  label: string;
  value: string | number;
  valueClassName?: string;
}

export function MetricCard({ label, value, valueClassName }: MetricCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>
      <p className={`mt-1 text-lg font-semibold ${valueClassName || "text-slate-900"}`}>
        {value}
      </p>
    </div>
  );
}
