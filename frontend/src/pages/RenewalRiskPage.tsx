import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { DashboardHeader } from "../components/molecules/DashboardHeader";
import { ResidentsTableControls } from "../components/molecules/ResidentsTableControls";
import type { RenewalEventStatus } from "../components/molecules/ResidentRiskRow.tsx";
import { ResidentSignalsGrid } from "../components/organisms/ResidentSignalsGrid";
import { ResidentsStatePanel } from "../components/organisms/ResidentsStatePanel";
import { ResidentsTable } from "../components/organisms/ResidentsTable";
import { RiskSummaryGrid } from "../components/organisms/RiskSummaryGrid";
import type { ResidentRiskResult } from "../types/renewalRisk";
import { useRenewalRisk } from "../hooks/useRenewalRisk";

type RiskTierFilter = "all" | "high" | "medium" | "low";
type RiskSort = "riskScore" | "daysToExpiry" | "name";

function RenewalRiskPage() {
  const { propertyId } = useParams<{ propertyId: string }>();
  const { data, loading, error, calculateRisk, residents } = useRenewalRisk(propertyId);
  const [sortBy, setSortBy] = useState<RiskSort>("riskScore");
  const [filterTier, setFilterTier] = useState<RiskTierFilter>("all");
  const [expandedResidentId, setExpandedResidentId] = useState<string | null>(null);
  const [renewalEventStatuses, setRenewalEventStatuses] = useState<Record<string, RenewalEventStatus>>(
    {}
  );

  const visibleResidents = useMemo(() => {
    const filteredResidents =
      filterTier === "all"
        ? residents
        : residents.filter((resident) => resident.riskTier === filterTier);

    return [...filteredResidents].sort((left, right) => {
      if (sortBy === "name") {
        return left.name.localeCompare(right.name);
      }

      if (sortBy === "daysToExpiry") {
        return left.daysToExpiry - right.daysToExpiry;
      }

      return right.riskScore - left.riskScore;
    });
  }, [filterTier, residents, sortBy]);

  useEffect(() => {
    if (
      expandedResidentId &&
      !visibleResidents.some((resident) => resident.residentId === expandedResidentId)
    ) {
      setExpandedResidentId(null);
    }
  }, [expandedResidentId, visibleResidents]);

  const handleToggleResident = (residentId: string) => {
    setExpandedResidentId((currentResidentId) =>
      currentResidentId === residentId ? null : residentId
    );
  };

  const handleTriggerRenewal = async (resident: ResidentRiskResult) => {
    if (!propertyId) {
      setRenewalEventStatuses((currentStatuses) => ({
        ...currentStatuses,
        [resident.residentId]: {
          state: "error",
          message: "Missing property ID.",
        },
      }));
      return;
    }

    setRenewalEventStatuses((currentStatuses) => ({
      ...currentStatuses,
      [resident.residentId]: { state: "loading" },
    }));

    try {
      const response = await fetch(
        `/api/v1/properties/${propertyId}/residents/${resident.residentId}/trigger-renewal`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            riskScore: resident.riskScore,
            riskTier: resident.riskTier,
            daysToExpiry: resident.daysToExpiry,
          }),
        }
      );

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(result?.error || result?.message || "Failed to trigger renewal event.");
      }

      setRenewalEventStatuses((currentStatuses) => ({
        ...currentStatuses,
        [resident.residentId]: {
          state: "success",
          message: "Event sent",
        },
      }));
    } catch (requestError) {
      setRenewalEventStatuses((currentStatuses) => ({
        ...currentStatuses,
        [resident.residentId]: {
          state: "error",
          message:
            requestError instanceof Error
              ? requestError.message
              : "Failed to trigger renewal event.",
        },
      }));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-6 py-8 lg:px-8">
        <DashboardHeader propertyId={propertyId} loading={loading} onRecalculate={calculateRisk} />

        <RiskSummaryGrid data={data} loading={loading} />

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">
            <p className="font-medium">Unable to load risk data</p>
            <p className="mt-1 text-sm">{error}</p>
          </div>
        )}

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <ResidentsTableControls
            sortBy={sortBy}
            onSortByChange={setSortBy}
            filterTier={filterTier}
            onFilterTierChange={setFilterTier}
            visibleCount={visibleResidents.length}
            totalCount={data?.totalResidents ?? 0}
          />

          <ResidentsStatePanel loading={loading} hasData={visibleResidents.length > 0} error={error} />

          {visibleResidents.length > 0 && (
            <ResidentsTable
              residents={visibleResidents}
              expandedResidentId={expandedResidentId}
              onToggleResident={handleToggleResident}
              onTriggerRenewal={handleTriggerRenewal}
              renewalEventStatuses={renewalEventStatuses}
            />
          )}

          {!loading && !error && data && visibleResidents.length === 0 && (
            <div className="px-6 py-6 text-sm text-slate-500">
              No residents match the selected filter.
            </div>
          )}
        </div>

        {data && <ResidentSignalsGrid residents={visibleResidents} />}
      </div>
    </div>
  );
}

export default RenewalRiskPage;
