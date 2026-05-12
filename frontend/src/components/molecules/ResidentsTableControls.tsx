type RiskTierFilter = "all" | "high" | "medium" | "low";
type RiskSort = "riskScore" | "daysToExpiry" | "name";

interface ResidentsTableControlsProps {
  sortBy: RiskSort;
  onSortByChange: (sortBy: RiskSort) => void;
  filterTier: RiskTierFilter;
  onFilterTierChange: (tier: RiskTierFilter) => void;
  visibleCount: number;
  totalCount: number;
}

export function ResidentsTableControls({
  sortBy,
  onSortByChange,
  filterTier,
  onFilterTierChange,
  visibleCount,
  totalCount,
}: ResidentsTableControlsProps) {
  return (
    <div className="flex flex-col gap-4 border-b border-slate-200 px-6 py-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Residents at risk</h2>
        <p className="text-sm text-slate-500">
          Showing {visibleCount} of {totalCount} active residents.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <span className="whitespace-nowrap font-medium text-slate-700">Sort by</span>
          <select
            value={sortBy}
            onChange={(event) => onSortByChange(event.target.value as RiskSort)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm focus:border-slate-400 focus:outline-none"
          >
            <option value="riskScore">Risk score</option>
            <option value="daysToExpiry">Days to expiry</option>
            <option value="name">Resident name</option>
          </select>
        </label>

        <label className="flex items-center gap-2 text-sm text-slate-600">
          <span className="whitespace-nowrap font-medium text-slate-700">Filter</span>
          <select
            value={filterTier}
            onChange={(event) => onFilterTierChange(event.target.value as RiskTierFilter)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm focus:border-slate-400 focus:outline-none"
          >
            <option value="all">All tiers</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </label>
      </div>
    </div>
  );
}
