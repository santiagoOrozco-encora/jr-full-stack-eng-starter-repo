import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { RenewalRiskResponse } from "../types/renewalRisk";

const API_URL = import.meta.env.VITE_API_URL || "";

interface UseRenewalRiskResult {
  data: RenewalRiskResponse | null;
  loading: boolean;
  error: string | null;
  calculateRisk: () => Promise<void>;
  residents: RenewalRiskResponse["residents"];
}

export function useRenewalRisk(propertyId?: string): UseRenewalRiskResult {
  const [data, setData] = useState<RenewalRiskResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestIdRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  const calculateRisk = useCallback(async () => {
    if (!propertyId) {
      setError("Missing property ID in the route.");
      return;
    }

    abortControllerRef.current?.abort();
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_URL}/api/v1/properties/${propertyId}/renewal-risk/calculate`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          signal: abortController.signal,
        }
      );

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        throw new Error(payload?.error || "Unable to calculate renewal risk for this property.");
      }

      const result = (await response.json()) as RenewalRiskResponse;
      if (requestIdRef.current === requestId) {
        setData(result);
      }
    } catch (requestError) {
      if (requestError instanceof DOMException && requestError.name === "AbortError") {
        return;
      }

      if (requestIdRef.current === requestId) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to calculate renewal risk for this property."
        );
      }
    } finally {
      if (requestIdRef.current === requestId) {
        setLoading(false);
      }
    }
  }, [propertyId]);

  useEffect(() => {
    void calculateRisk();

    return () => {
      abortControllerRef.current?.abort();
    };
  }, [calculateRisk]);

  const residents = useMemo(() => data?.residents ?? [], [data]);

  return {
    data,
    loading,
    error,
    calculateRisk,
    residents,
  };
}
