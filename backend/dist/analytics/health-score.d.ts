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
export declare function computeWeightedP95(records: CleanedServiceRecord[]): number | null;
export declare function computeServiceHealthScore(records: CleanedServiceRecord[], expectedDays: number, baselineRecords?: CleanedServiceRecord[]): HealthScoreBreakdown;
