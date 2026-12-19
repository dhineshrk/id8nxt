export declare enum HealthStatusEnum {
    HEALTHY = "HEALTHY",
    WARNING = "WARNING",
    CRITICAL = "CRITICAL"
}
export declare enum InsightSeverityEnum {
    CRITICAL = "CRITICAL",
    HIGH = "HIGH",
    MEDIUM = "MEDIUM",
    LOW = "LOW"
}
export declare enum InsightCategoryEnum {
    LATENCY_INCREASE = "LATENCY_INCREASE",
    ERROR_RATE_INCREASE = "ERROR_RATE_INCREASE",
    PERSISTENT_DEGRADATION = "PERSISTENT_DEGRADATION",
    TRAFFIC_SHIFT = "TRAFFIC_SHIFT",
    COST_ANOMALY = "COST_ANOMALY",
    MISSING_DATA = "MISSING_DATA",
    DATA_QUALITY = "DATA_QUALITY"
}
export declare class KpiMetricModel {
    label: string;
    value: number;
    previousValue: number | null;
    percentageChange: number | null;
    status: HealthStatusEnum;
    unit: string;
    contextNote: string;
}
export declare class DailyAggregatePointModel {
    date: string;
    requests: number;
    errors: number;
    errorRatePercent: number;
    p95Ms: number | null;
    costUsd: number;
    observationCount: number;
}
export declare class DashboardOverviewModel {
    totalRequests: KpiMetricModel;
    overallErrorRate: KpiMetricModel;
    infrastructureCost: KpiMetricModel;
    averageP95Latency: KpiMetricModel;
    systemStatus: HealthStatusEnum;
    activeServicesCount: number;
    healthyServicesCount: number;
    warningServicesCount: number;
    criticalServicesCount: number;
    dateRangeStart: string;
    dateRangeEnd: string;
    previousPeriodStart: string | null;
    previousPeriodEnd: string | null;
    dailyTrends: DailyAggregatePointModel[];
    lastUpdated: string;
}
export declare class ServiceMetricRecordModel {
    date: string;
    service: string;
    originalService: string;
    region: string;
    requests: number | null;
    errors: number | null;
    p95Ms: number | null;
    costUsd: number | null;
    hasValidCost: boolean;
    hasValidP95: boolean;
    hasMissingMetric: boolean;
}
export declare class ServiceMetricsPageModel {
    items: ServiceMetricRecordModel[];
    totalCount: number;
}
export declare class ServiceHealthModel {
    service: string;
    region: string;
    requests: number;
    errors: number;
    errorRatePercent: number;
    p95Ms: number | null;
    costUsd: number;
    costPer1kRequests: number | null;
    healthScore: number;
    status: HealthStatusEnum;
    observedDays: number;
    expectedDays: number;
    missingP95Count: number;
    invalidCostCount: number;
    reasons: string[];
}
export declare class OperationalInsightModel {
    id: string;
    severity: InsightSeverityEnum;
    category: InsightCategoryEnum;
    service: string;
    title: string;
    whatHappened: string;
    supportingMetric: string;
    comparisonPeriod: string;
    whyItMatters: string;
    suggestedInvestigation: string;
    detectedAt: string;
    priorityScore: number;
}
export declare class ServiceDetailsModel {
    service: string;
    region: string;
    status: HealthStatusEnum;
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
    dailyMetrics: ServiceMetricRecordModel[];
    insights: OperationalInsightModel[];
    observations: string[];
}
export declare class DuplicateRecordIssueModel {
    service: string;
    date: string;
    originalService: string;
    sourceIndex: number;
    reason: string;
    isExactDuplicate: boolean;
    keptSourceIndex: number;
    requests: number | null;
    errors: number | null;
    p95Ms: number | null;
    costUsd: number | null;
}
export declare class InvalidCostIssueModel {
    service: string;
    date: string;
    sourceIndex: number;
    rawCostUsd: number | null;
    reason: string;
}
export declare class MissingMetricIssueModel {
    service: string;
    date: string;
    sourceIndex: number;
    field: string;
    reason: string;
}
export declare class MissingObservationIssueModel {
    service: string;
    date: string;
    expectedRegion: string;
}
export declare class CasingNormalizationIssueModel {
    originalService: string;
    normalizedService: string;
    date: string;
    sourceIndex: number;
}
export declare class DataQualityReportModel {
    totalSourceRecords: number;
    validRecords: number;
    duplicateRecordsCount: number;
    invalidCostRecordsCount: number;
    missingMetricValuesCount: number;
    missingObservationsCount: number;
    outOfOrderRecordsCount: number;
    casingNormalizationsCount: number;
    completenessPercent: number;
    dateRangeStart: string;
    dateRangeEnd: string;
    expectedObservations: number;
    cleaningNotes: string[];
    duplicateRecords: DuplicateRecordIssueModel[];
    invalidCostRecords: InvalidCostIssueModel[];
    missingMetricRecords: MissingMetricIssueModel[];
    missingObservations: MissingObservationIssueModel[];
    casingNormalizations: CasingNormalizationIssueModel[];
}
