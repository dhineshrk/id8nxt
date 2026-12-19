import { CleanedServiceRecord } from './types';

export type HealthStatus = 'HEALTHY' | 'WARNING' | 'CRITICAL';

export interface HealthScoreBreakdown {
  score: number;
  status: HealthStatus;
  errorRatePercent: number;
  weightedP95Ms: number | null;
  totalRequests: number;
  totalErrors: number;
  totalCostUsd: number;
  costPer1kRequests: number | null;
  observedDays: number;
  expectedDays: number;
  missingP95Count: number;
  invalidCostCount: number;
  reasons: string[];
}

export function computeWeightedP95(records: CleanedServiceRecord[]): number | null {
  let weightedSum = 0;
  let weightTotal = 0;
  for (const r of records) {
    if (r.p95Ms !== null && r.requests !== null && r.requests > 0) {
      weightedSum += r.p95Ms * r.requests;
      weightTotal += r.requests;
    }
  }
  if (weightTotal === 0) {
    // Fallback to simple mean of valid p95 observations if requests are missing
    const validP95s = records.map((r) => r.p95Ms).filter((v): v is number => v !== null);
    if (validP95s.length === 0) return null;
    return Number((validP95s.reduce((a, b) => a + b, 0) / validP95s.length).toFixed(1));
  }
  return Number((weightedSum / weightTotal).toFixed(1));
}

export function computeServiceHealthScore(
  records: CleanedServiceRecord[],
  expectedDays: number,
  baselineRecords?: CleanedServiceRecord[],
): HealthScoreBreakdown {
  const sorted = [...records].sort((a, b) => a.date.localeCompare(b.date));
  const totalRequests = sorted.reduce((acc, r) => acc + (r.requests ?? 0), 0);
  const totalErrors = sorted.reduce((acc, r) => acc + (r.errors ?? 0), 0);
  const totalCostUsd = Number(
    sorted.reduce((acc, r) => acc + (r.hasValidCost && r.costUsd !== null ? r.costUsd : 0), 0).toFixed(2),
  );

  const errorRatePercent =
    totalRequests > 0 ? Number(((totalErrors / totalRequests) * 100).toFixed(3)) : 0;
  const weightedP95Ms = computeWeightedP95(sorted);
  const costPer1kRequests =
    totalRequests > 0 ? Number(((totalCostUsd / totalRequests) * 1000).toFixed(4)) : null;

  const missingP95Count = sorted.filter((r) => r.p95Ms === null).length;
  const invalidCostCount = sorted.filter((r) => !r.hasValidCost).length;
  const observedDays = sorted.length;

  let score = 100;
  const reasons: string[] = [];

  // 1. Error rate penalty (window + recent 3-day tail)
  const recentTail = sorted.slice(-3);
  const recentReq = recentTail.reduce((acc, r) => acc + (r.requests ?? 0), 0);
  const recentErr = recentTail.reduce((acc, r) => acc + (r.errors ?? 0), 0);
  const recentErrorRate = recentReq > 0 ? (recentErr / recentReq) * 100 : errorRatePercent;
  const effectiveErrorRate = Math.max(errorRatePercent, recentErrorRate * 0.9);

  if (effectiveErrorRate > 0.5) {
    const errPenalty = Math.min(45, (effectiveErrorRate - 0.5) * 14);
    score -= errPenalty;
    reasons.push(
      `Elevated error rate (${errorRatePercent.toFixed(2)}% avg, ${recentErrorRate.toFixed(2)}% recent 3d)`,
    );
  }

  // 2. Latency degradation & absolute SLA penalty
  const recent5 = sorted.slice(-5);
  const recent5P95 = computeWeightedP95(recent5);
  const refRecords =
    baselineRecords && baselineRecords.length > 0
      ? baselineRecords
      : sorted.length > 5
        ? sorted.slice(0, sorted.length - 5)
        : sorted;
  const baselineP95 = computeWeightedP95(refRecords);

  if (recent5P95 !== null && baselineP95 !== null && baselineP95 > 0) {
    const ratio = recent5P95 / baselineP95;
    if (ratio > 1.25) {
      const degPenalty = Math.min(25, (ratio - 1.25) * 15);
      score -= degPenalty;
      reasons.push(
        `P95 latency degraded ${Math.round((ratio - 1) * 100)}% vs baseline (${Math.round(recent5P95)}ms vs ${Math.round(baselineP95)}ms)`,
      );
    }
  }

  if (weightedP95Ms !== null && weightedP95Ms > 800) {
    const absPenalty = Math.min(10, ((weightedP95Ms - 800) / 100) * 2);
    score -= absPenalty;
    if (weightedP95Ms > 1000) {
      reasons.push(`High average P95 latency (${Math.round(weightedP95Ms)}ms)`);
    }
  }

  // 3. Data completeness & quality penalty (missing data is never silently healthy)
  if (expectedDays > 0 && observedDays < expectedDays) {
    const missingDays = expectedDays - observedDays;
    const completenessPenalty = Math.min(12, missingDays * 6);
    score -= completenessPenalty;
    reasons.push(`Missing ${missingDays} daily observation(s) in selected range`);
  }

  if (missingP95Count > 0) {
    const p95MissingPenalty = Math.min(8, missingP95Count * 4);
    score -= p95MissingPenalty;
    reasons.push(`${missingP95Count} missing P95 latency observation(s)`);
  }

  if (weightedP95Ms === null) {
    score -= 15;
    reasons.push('No valid P95 latency observations available');
  }

  if (invalidCostCount > 0) {
    const costPenalty = Math.min(5, invalidCostCount * 3);
    score -= costPenalty;
    reasons.push(`${invalidCostCount} invalid negative cost record(s) excluded`);
  }

  const finalScore = Math.max(0, Math.min(100, Math.round(score)));
  const status: HealthStatus =
    finalScore >= 80 ? 'HEALTHY' : finalScore >= 55 ? 'WARNING' : 'CRITICAL';

  return {
    score: finalScore,
    status,
    errorRatePercent,
    weightedP95Ms,
    totalRequests,
    totalErrors,
    totalCostUsd,
    costPer1kRequests,
    observedDays,
    expectedDays,
    missingP95Count,
    invalidCostCount,
    reasons,
  };
}
