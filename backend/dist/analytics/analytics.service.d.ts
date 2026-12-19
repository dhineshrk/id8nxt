import { HealthStatus } from './health-score';
import { OperationalInsight } from './insights-engine';
import { CleanedServiceRecord, DataQualityReport } from './types';
export interface AnalyticsFilter {
    startDate?: string;
    endDate?: string;
    services?: string[];
    regions?: string[];
    search?: string;
}
export interface KpiMetric {
    label: string;
    value: number;
    previousValue: number | null;
    percentageChange: number | null;
    status: HealthStatus;
    unit: string;
    contextNote: string;
}
export interface DailyAggregatePoint {
    date: string;
    requests: number;
    errors: number;
    errorRatePercent: number;
    p95Ms: number | null;
    costUsd: number;
    observationCount: number;
}
export interface DashboardOverviewResult {
    totalRequests: KpiMetric;
    overallErrorRate: KpiMetric;
    infrastructureCost: KpiMetric;
    averageP95Latency: KpiMetric;
    systemStatus: HealthStatus;
    activeServicesCount: number;
    healthyServicesCount: number;
    warningServicesCount: number;
    criticalServicesCount: number;
    dateRangeStart: string;
    dateRangeEnd: string;
    previousPeriodStart: string | null;
    previousPeriodEnd: string | null;
    dailyTrends: DailyAggregatePoint[];
    lastUpdated: string;
}
export interface ServiceHealthItem {
    service: string;
    region: string;
    requests: number;
    errors: number;
    errorRatePercent: number;
    p95Ms: number | null;
    costUsd: number;
    costPer1kRequests: number | null;
    healthScore: number;
    status: HealthStatus;
    observedDays: number;
    expectedDays: number;
    missingP95Count: number;
    invalidCostCount: number;
    reasons: string[];
}
export interface ServiceDetailsResult {
    service: string;
    region: string;
    status: HealthStatus;
    healthScore: number;
    requests: number;
    errors: number;
    errorRatePercent: number;
    p95Ms: number | null;
    costUsd: number;
    costPer1kRequests: number | null;
    observedDays: number;
    expectedDays: number;
    missingP95Count: number;
    invalidCostCount: number;
    reasons: string[];
    dailyMetrics: CleanedServiceRecord[];
    insights: OperationalInsight[];
    observations: string[];
}
export declare class AnalyticsService {
    private readonly dataset;
    private readonly loadedAt;
    constructor();
    private loadRawDataset;
    getAvailableServices(): string[];
    getAvailableRegions(): string[];
    getDataQuality(): DataQualityReport;
    private resolveDateBounds;
    private filterRecords;
    private aggregatePeriodKpis;
    private calcPctChange;
    getDashboardOverview(filter?: AnalyticsFilter): DashboardOverviewResult;
    getServiceMetrics(filter?: AnalyticsFilter): CleanedServiceRecord[];
    getServiceHealth(filter?: AnalyticsFilter): ServiceHealthItem[];
    getServiceInsights(filter?: AnalyticsFilter): OperationalInsight[];
    getServiceDetails(serviceName: string, filter?: AnalyticsFilter): ServiceDetailsResult;
}
