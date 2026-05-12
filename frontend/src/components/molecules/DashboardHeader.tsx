import { Link } from "react-router-dom";

interface DashboardHeaderProps {
  propertyId?: string;
  onRecalculate: () => void;
  loading: boolean;
}

export function DashboardHeader({ propertyId, onRecalculate, loading }: DashboardHeaderProps) {
  return (
    <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">
          Renewal Risk Dashboard
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900">Property {propertyId}</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Resident risk is calculated automatically when you open this page. The
          table below is sorted from highest to lowest risk.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onRecalculate}
          disabled={loading}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Recalculating..." : "Recalculate"}
        </button>
        <Link
          to="/"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
        >
          Back to properties
        </Link>
      </div>
    </div>
  );
}
