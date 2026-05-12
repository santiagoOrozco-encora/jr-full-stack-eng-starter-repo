import { StatusMessage } from "../atoms/StatusMessage";

interface ResidentsStatePanelProps {
  loading: boolean;
  hasData: boolean;
  error?: string | null;
}

export function ResidentsStatePanel({ loading, hasData, error }: ResidentsStatePanelProps) {
  if (error) {
    return null;
  }

  if (loading && !hasData) {
    return <StatusMessage title="Calculating" description="Calculating renewal risk scores..." />;
  }

  if (!hasData) {
    return (
      <StatusMessage
        title="No data yet"
        description="No resident risk data is available yet."
      />
    );
  }

  return null;
}
