import express from "express";
import cors from "cors";
import { pool } from "./db";
import { randomUUID } from "crypto";
import {
  applyInteractionBonuses,
  calculateBaseScore,
  calculateRentGapPct,
  calculateSignals,
  getRiskTier,
  isValidUUID,
  type ResidentRiskData,
  type ResidentRiskResult,
} from "./utils/renewalRisk";

const app = express();
const PORT = process.env.PORT || 3003;

app.use(cors());
app.use(express.json());

// Health check
app.get("/api/health", async (_req, res) => {
  try {
    const result = await pool.query("SELECT NOW() as now");
    res.json({ status: "ok", time: result.rows[0].now });
  } catch (err) {
    res.status(500).json({ status: "error", message: "Database connection failed" });
  }
});

// Get the seeded property (convenience endpoint for the frontend)
app.get("/api/v1/properties", async (_req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, name, address, city, state, zip_code FROM properties WHERE status = 'active'"
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch properties" });
  }
});

// POST endpoint to calculate renewal risk scores
app.post("/api/v1/properties/:propertyId/renewal-risk/calculate", async (req, res) => {
  const { propertyId } = req.params;

  if (!propertyId || !isValidUUID(propertyId)) {
    return res.status(400).json({ error: "Invalid propertyId format. Must be a valid UUID." });
  }

  try {
    const propertyCheck = await pool.query(
      "SELECT id FROM properties WHERE id = $1 AND status = 'active'",
      [propertyId]
    );

    if (propertyCheck.rows.length === 0) {
      return res.status(404).json({ error: "Property not found or inactive." });
    }

    const residentsQuery = `
      SELECT
        r.id AS resident_id,
        l.id AS lease_id,
        r.first_name,
        r.last_name,
        u.unit_number,
        l.lease_end_date,
        l.monthly_rent,
        COALESCE(up.market_rent, l.monthly_rent) AS market_rent,
        (l.lease_end_date::date - CURRENT_DATE) AS days_to_expiry,
        COALESCE(has_renewal_offer.renewal_offered, FALSE) AS has_renewal_offer,
        COALESCE(is_delinquent.is_delinquent, FALSE) AS is_delinquent,
        u.id AS unit_id
      FROM residents r
      INNER JOIN leases l ON r.id = l.resident_id
      INNER JOIN units u ON r.unit_id = u.id
      LEFT JOIN LATERAL (
        -- Get most recent unit pricing for this unit
        SELECT market_rent FROM unit_pricing
        WHERE unit_id = u.id AND effective_date <= CURRENT_DATE
        ORDER BY effective_date DESC
        LIMIT 1
      ) up ON TRUE
      LEFT JOIN LATERAL (
        -- Check if resident has any renewal offer for this lease
        SELECT TRUE AS renewal_offered FROM renewal_offers
        WHERE resident_id = r.id AND lease_id = l.id
        LIMIT 1
      ) has_renewal_offer ON TRUE
      LEFT JOIN LATERAL (
        -- Check if resident has any late_fee charge in last 6 months
        SELECT TRUE AS is_delinquent FROM resident_ledger
        WHERE resident_id = r.id
          AND charge_code = 'late_fee'
          AND transaction_date >= CURRENT_DATE - INTERVAL '6 months'
        LIMIT 1
      ) is_delinquent ON TRUE
      WHERE r.property_id = $1
        AND l.status = 'active'
        AND l.lease_end_date > CURRENT_DATE
      ORDER BY r.id;
    `;

    const residentsResult = await pool.query(residentsQuery, [propertyId]);
    const rawResidents: ResidentRiskData[] = residentsResult.rows.map((row) => ({
      residentId: row.resident_id,
      leaseId: row.lease_id,
      firstName: row.first_name,
      lastName: row.last_name,
      unitId: row.unit_id,
      unitNumber: row.unit_number,
      leaseEndDate: row.lease_end_date,
      monthlyRent: parseFloat(row.monthly_rent),
      marketRent: parseFloat(row.market_rent),
      daysToExpiry: parseInt(row.days_to_expiry),
      isDelinquent: row.is_delinquent,
      hasRenewalOffer: row.has_renewal_offer,
    }));

    const riskResults: ResidentRiskResult[] = [];
    const riskTierCounts = { high: 0, medium: 0, low: 0 };

    for (const resident of rawResidents) {
      const signals = calculateSignals(resident);
      const baseScore = calculateBaseScore(signals);
      const finalScore = applyInteractionBonuses(baseScore, signals);
      const riskTier = getRiskTier(finalScore);

      riskTierCounts[riskTier]++;

      riskResults.push({
        residentId: resident.residentId,
        name: `${resident.firstName} ${resident.lastName}`,
        unitId: resident.unitId,
        unitNumber: resident.unitNumber,
        riskScore: Math.round(finalScore),
        riskTier,
        daysToExpiry: resident.daysToExpiry,
        signals: {
          daysToExpiryDays: resident.daysToExpiry,
          paymentHistoryDelinquent: resident.isDelinquent,
          noRenewalOfferYet: !resident.hasRenewalOffer,
          rentGrowthAboveMarket: signals.rentGapScore > 0,
        },
      });
    }

    if (riskResults.length > 0) {
      await pool.query("DELETE FROM renewal_risk_scores WHERE property_id = $1", [propertyId]);

      // Prepare the VALUES clause dynamically based on number of residents
      const valueParts: string[] = [];
      const params: (string | number | boolean)[] = [propertyId];
      let paramIdx = 2;

      for (let i = 0; i < rawResidents.length; i++) {
        const resident = rawResidents[i];
        const result = riskResults[i];
        const rentGapPct = calculateRentGapPct(resident.marketRent, resident.monthlyRent);

        valueParts.push(
          `($${paramIdx++}, $${paramIdx++}, $${paramIdx++}, $${paramIdx++}, $${paramIdx++}, $${paramIdx++}, $${paramIdx++}, $${paramIdx++})`
        );

        params.push(resident.residentId);
        params.push(resident.leaseId);
        params.push(result.riskScore);
        params.push(result.riskTier);
        params.push(resident.daysToExpiry);
        params.push(resident.isDelinquent);
        params.push(resident.hasRenewalOffer);
        params.push(rentGapPct);
      }

      const insertQuery = `
        INSERT INTO renewal_risk_scores (
          property_id,
          resident_id,
          lease_id,
          risk_score,
          risk_tier,
          days_to_expiry,
          is_delinquent,
          has_renewal_offer,
          rent_gap_pct,
          calculated_at
        )
        SELECT
          $1::uuid,
          resident_id::uuid,
          lease_id::uuid,
          risk_score::integer,
          risk_tier::text,
          days_to_expiry::integer,
          is_delinquent::boolean,
          has_renewal_offer::boolean,
          rent_gap_pct::numeric,
          CURRENT_TIMESTAMP
        FROM (
          VALUES
          ${valueParts.join(",")}
        ) AS data(resident_id, lease_id, risk_score, risk_tier, days_to_expiry, is_delinquent, has_renewal_offer, rent_gap_pct)
      `;

      await pool.query(insertQuery, params);
    }

    const response = {
      propertyId,
      calculatedAt: new Date().toISOString(),
      totalResidents: riskResults.length,
      riskTiers: riskTierCounts,
      residents: riskResults,
    };

    res.json(response);
  } catch (err) {
    res.status(500).json({ error: "Failed to calculate renewal risk scores" });
  }
});

// POST endpoint to trigger a renewal event for a single resident
app.post(
  "/api/v1/properties/:propertyId/residents/:residentId/trigger-renewal",
  async (req, res) => {
    const { propertyId, residentId } = req.params;

    if (!propertyId || !isValidUUID(propertyId) || !residentId || !isValidUUID(residentId)) {
      return res.status(400).json({ error: "Invalid propertyId or residentId format." });
    }

    const mockRmsUrl = process.env.MOCK_RMS_URL;
    if (!mockRmsUrl) {
      return res.status(500).json({ error: "MOCK_RMS_URL is not configured." });
    }

    try {
      const riskResult = await pool.query(
        `
          SELECT
            rr.risk_score,
            rr.risk_tier,
            rr.days_to_expiry,
            r.first_name,
            r.last_name
          FROM renewal_risk_scores rr
          INNER JOIN residents r
            ON r.id = rr.resident_id
           AND r.property_id = rr.property_id
          WHERE rr.property_id = $1
            AND rr.resident_id = $2
          ORDER BY rr.calculated_at DESC
          LIMIT 1
        `,
        [propertyId, residentId]
      );

      if (riskResult.rows.length === 0) {
        return res.status(404).json({
          error: "Risk data not found for this resident and property.",
        });
      }

      const riskRow = riskResult.rows[0];
      const eventId = randomUUID();
      const payload = {
        event: "renewal.risk_flagged",
        eventId,
        timestamp: new Date().toISOString(),
        propertyId,
        residentId,
        data: {
          riskScore: Number(riskRow.risk_score),
          riskTier: riskRow.risk_tier,
          daysToExpiry: Number(riskRow.days_to_expiry),
        },
      };

      const mockResponse = await fetch(mockRmsUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const mockResponseBody = await mockResponse.json().catch(() => null);

      if (!mockResponse.ok) {
        return res.status(502).json({
          error:
            mockResponseBody?.message ||
            mockResponseBody?.error ||
            "Mock RMS rejected the renewal event.",
        });
      }

      return res.json({
        status: "ok",
        eventId,
        deliveredTo: mockRmsUrl,
        propertyId,
        residentId,
        payload,
        mockResponse: mockResponseBody,
      });
    } catch (err) {
      return res.status(500).json({
        error: "Failed to trigger renewal event.",
      });
    }
  }
);

// =============================================================
// TODO (Bonus): Add your trigger renewal event endpoint here
//
// POST /api/v1/properties/:propertyId/residents/:residentId/trigger-renewal
//
// This should POST to the mock RMS endpoint (MOCK_RMS_URL env var).
// =============================================================

app.listen(PORT, () => {
  console.log(`✓ Backend running on http://localhost:${PORT}`);
  console.log(`✓ Health check: http://localhost:${PORT}/api/health`);
  console.log(`✓ Mock RMS URL: ${process.env.MOCK_RMS_URL || "not configured"}`);
});
