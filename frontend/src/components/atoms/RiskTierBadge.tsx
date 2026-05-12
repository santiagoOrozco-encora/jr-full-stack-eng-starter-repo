type RiskTier = "high" | "medium" | "low";

interface RiskTierBadgeProps {
  tier: RiskTier;
}

function getRiskTierStyles(tier: RiskTier) {
  switch (tier) {
    case "high":
      return "bg-red-100 text-red-800 border-red-200";
    case "medium":
      return "bg-yellow-100 text-yellow-800 border-yellow-200";
    default:
      return "bg-green-100 text-green-800 border-green-200";
  }
}

export function RiskTierBadge({ tier }: RiskTierBadgeProps) {
  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wide ${getRiskTierStyles(
        tier
      )}`}
    >
      {tier}
    </span>
  );
}
