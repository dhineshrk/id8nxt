export type HealthStatus = 'HEALTHY' | 'WARNING' | 'CRITICAL';
export type InsightSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
export type InsightCategory =
  | 'LATENCY_INCREASE'
  | 'ERROR_RATE_INCREASE'
  | 'PERSISTENT_DEGRADATION'
  | 'TRAFFIC_SHIFT'
  | 'COST_ANOMALY'
  | 'MISSING_DATA'
  | 'DATA_QUALITY';

export interface MetricsFilter {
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

export interface DashboardOverview {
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

export interface ServiceMetricRecord {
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

export interface ServiceHealth {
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

export interface OperationalInsight {
  id: string;
  severity: InsightSeverity;
  category: InsightCategory;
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

export interface ServiceDetails {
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
  dailyMetrics: ServiceMetricRecord[];
  insights: OperationalInsight[];
  observations: string[];
}

export interface DuplicateRecordIssue {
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

export interface InvalidCostIssue {
  service: string;
  date: string;
  sourceIndex: number;
  rawCostUsd: number | null;
  reason: string;
}

export interface MissingMetricIssue {
  service: string;
  date: string;
  sourceIndex: number;
  field: string;
  reason: string;
}

export interface MissingObservationIssue {
  service: string;
  date: string;
  expectedRegion: string;
}

export interface CasingNormalizationIssue {
  originalService: string;
  normalizedService: string;
  date: string;
  sourceIndex: number;
}

export interface DataQualityReport {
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
  duplicateRecords: DuplicateRecordIssue[];
  invalidCostRecords: InvalidCostIssue[];
  missingMetricRecords: MissingMetricIssue[];
  missingObservations: MissingObservationIssue[];
  casingNormalizations: CasingNormalizationIssue[];
}
