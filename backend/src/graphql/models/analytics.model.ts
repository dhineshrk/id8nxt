import { Field, Float, Int, ObjectType, registerEnumType } from '@nestjs/graphql';

export enum HealthStatusEnum {
  HEALTHY = 'HEALTHY',
  WARNING = 'WARNING',
  CRITICAL = 'CRITICAL',
}

export enum InsightSeverityEnum {
  CRITICAL = 'CRITICAL',
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
}

export enum InsightCategoryEnum {
  LATENCY_INCREASE = 'LATENCY_INCREASE',
  ERROR_RATE_INCREASE = 'ERROR_RATE_INCREASE',
  PERSISTENT_DEGRADATION = 'PERSISTENT_DEGRADATION',
  TRAFFIC_SHIFT = 'TRAFFIC_SHIFT',
  COST_ANOMALY = 'COST_ANOMALY',
  MISSING_DATA = 'MISSING_DATA',
  DATA_QUALITY = 'DATA_QUALITY',
}

registerEnumType(HealthStatusEnum, { name: 'HealthStatus' });
registerEnumType(InsightSeverityEnum, { name: 'InsightSeverity' });
registerEnumType(InsightCategoryEnum, { name: 'InsightCategory' });

@ObjectType()
export class KpiMetricModel {
  @Field()
  label!: string;

  @Field(() => Float)
  value!: number;

  @Field(() => Float, { nullable: true })
  previousValue!: number | null;

  @Field(() => Float, { nullable: true })
  percentageChange!: number | null;

  @Field(() => HealthStatusEnum)
  status!: HealthStatusEnum;

  @Field()
  unit!: string;

  @Field()
  contextNote!: string;
}

@ObjectType()
export class DailyAggregatePointModel {
  @Field()
  date!: string;

  @Field(() => Int)
  requests!: number;

  @Field(() => Int)
  errors!: number;

  @Field(() => Float)
  errorRatePercent!: number;

  @Field(() => Float, { nullable: true })
  p95Ms!: number | null;

  @Field(() => Float)
  costUsd!: number;

  @Field(() => Int)
  observationCount!: number;
}

@ObjectType()
export class DashboardOverviewModel {
  @Field(() => KpiMetricModel)
  totalRequests!: KpiMetricModel;

  @Field(() => KpiMetricModel)
  overallErrorRate!: KpiMetricModel;

  @Field(() => KpiMetricModel)
  infrastructureCost!: KpiMetricModel;

  @Field(() => KpiMetricModel)
  averageP95Latency!: KpiMetricModel;

  @Field(() => HealthStatusEnum)
  systemStatus!: HealthStatusEnum;

  @Field(() => Int)
  activeServicesCount!: number;

  @Field(() => Int)
  healthyServicesCount!: number;

  @Field(() => Int)
  warningServicesCount!: number;

  @Field(() => Int)
  criticalServicesCount!: number;

  @Field()
  dateRangeStart!: string;

  @Field()
  dateRangeEnd!: string;

  @Field(() => String, { nullable: true })
  previousPeriodStart!: string | null;

  @Field(() => String, { nullable: true })
  previousPeriodEnd!: string | null;

  @Field(() => [DailyAggregatePointModel])
  dailyTrends!: DailyAggregatePointModel[];

  @Field()
  lastUpdated!: string;
}

@ObjectType()
export class ServiceMetricRecordModel {
  @Field()
  date!: string;

  @Field()
  service!: string;

  @Field()
  originalService!: string;

  @Field()
  region!: string;

  @Field(() => Int, { nullable: true })
  requests!: number | null;

  @Field(() => Int, { nullable: true })
  errors!: number | null;

  @Field(() => Float, { nullable: true })
  p95Ms!: number | null;

  @Field(() => Float, { nullable: true })
  costUsd!: number | null;

  @Field()
  hasValidCost!: boolean;

  @Field()
  hasValidP95!: boolean;

  @Field()
  hasMissingMetric!: boolean;
}

@ObjectType()
export class ServiceMetricsPageModel {
  @Field(() => [ServiceMetricRecordModel])
  items!: ServiceMetricRecordModel[];

  @Field(() => Int)
  totalCount!: number;
}

@ObjectType()
export class ServiceHealthModel {
  @Field()
  service!: string;

  @Field()
  region!: string;

  @Field(() => Int)
  requests!: number;

  @Field(() => Int)
  errors!: number;

  @Field(() => Float)
  errorRatePercent!: number;

  @Field(() => Float, { nullable: true })
  p95Ms!: number | null;

  @Field(() => Float)
  costUsd!: number;

  @Field(() => Float, { nullable: true })
  costPer1kRequests!: number | null;

  @Field(() => Int)
  healthScore!: number;

  @Field(() => HealthStatusEnum)
  status!: HealthStatusEnum;

  @Field(() => Int)
  observedDays!: number;

  @Field(() => Int)
  expectedDays!: number;

  @Field(() => Int)
  missingP95Count!: number;

  @Field(() => Int)
  invalidCostCount!: number;

  @Field(() => [String])
  reasons!: string[];
}

@ObjectType()
export class OperationalInsightModel {
  @Field()
  id!: string;

  @Field(() => InsightSeverityEnum)
  severity!: InsightSeverityEnum;

  @Field(() => InsightCategoryEnum)
  category!: InsightCategoryEnum;

  @Field()
  service!: string;

  @Field()
  title!: string;

  @Field()
  whatHappened!: string;

  @Field()
  supportingMetric!: string;

  @Field()
  comparisonPeriod!: string;

  @Field()
  whyItMatters!: string;

  @Field()
  suggestedInvestigation!: string;

  @Field()
  detectedAt!: string;

  @Field(() => Int)
  priorityScore!: number;
}

@ObjectType()
export class ServiceDetailsModel {
  @Field()
  service!: string;

  @Field()
  region!: string;

  @Field(() => HealthStatusEnum)
  status!: HealthStatusEnum;

  @Field(() => Int)
  healthScore!: number;

  @Field(() => Int)
  requests!: number;

  @Field(() => Int)
  errors!: number;

  @Field(() => Float)
  errorRatePercent!: number;

  @Field(() => Float, { nullable: true })
  p95Ms!: number | null;

  @Field(() => Float)
  costUsd!: number;

  @Field(() => Float, { nullable: true })
  costPer1kRequests!: number | null;

  @Field(() => Int)
  observedDays!: number;

  @Field(() => Int)
  expectedDays!: number;

  @Field(() => Int)
  missingP95Count!: number;

  @Field(() => Int)
  invalidCostCount!: number;

  @Field(() => [String])
  reasons!: string[];

  @Field(() => [ServiceMetricRecordModel])
  dailyMetrics!: ServiceMetricRecordModel[];

  @Field(() => [OperationalInsightModel])
  insights!: OperationalInsightModel[];

  @Field(() => [String])
  observations!: string[];
}

@ObjectType()
export class DuplicateRecordIssueModel {
  @Field()
  service!: string;

  @Field()
  date!: string;

  @Field()
  originalService!: string;

  @Field(() => Int)
  sourceIndex!: number;

  @Field()
  reason!: string;

  @Field()
  isExactDuplicate!: boolean;

  @Field(() => Int)
  keptSourceIndex!: number;

  @Field(() => Int, { nullable: true })
  requests!: number | null;

  @Field(() => Int, { nullable: true })
  errors!: number | null;

  @Field(() => Float, { nullable: true })
  p95Ms!: number | null;

  @Field(() => Float, { nullable: true })
  costUsd!: number | null;
}

@ObjectType()
export class InvalidCostIssueModel {
  @Field()
  service!: string;

  @Field()
  date!: string;

  @Field(() => Int)
  sourceIndex!: number;

  @Field(() => Float, { nullable: true })
  rawCostUsd!: number | null;

  @Field()
  reason!: string;
}

@ObjectType()
export class MissingMetricIssueModel {
  @Field()
  service!: string;

  @Field()
  date!: string;

  @Field(() => Int)
  sourceIndex!: number;

  @Field()
  field!: string;

  @Field()
  reason!: string;
}

@ObjectType()
export class MissingObservationIssueModel {
  @Field()
  service!: string;

  @Field()
  date!: string;

  @Field()
  expectedRegion!: string;
}

@ObjectType()
export class CasingNormalizationIssueModel {
  @Field()
  originalService!: string;

  @Field()
  normalizedService!: string;

  @Field()
  date!: string;

  @Field(() => Int)
  sourceIndex!: number;
}

@ObjectType()
export class DataQualityReportModel {
  @Field(() => Int)
  totalSourceRecords!: number;

  @Field(() => Int)
  validRecords!: number;

  @Field(() => Int)
  duplicateRecordsCount!: number;

  @Field(() => Int)
  invalidCostRecordsCount!: number;

  @Field(() => Int)
  missingMetricValuesCount!: number;

  @Field(() => Int)
  missingObservationsCount!: number;

  @Field(() => Int)
  outOfOrderRecordsCount!: number;

  @Field(() => Int)
  casingNormalizationsCount!: number;

  @Field(() => Float)
  completenessPercent!: number;

  @Field()
  dateRangeStart!: string;

  @Field()
  dateRangeEnd!: string;

  @Field(() => Int)
  expectedObservations!: number;

  @Field(() => [String])
  cleaningNotes!: string[];

  @Field(() => [DuplicateRecordIssueModel])
  duplicateRecords!: DuplicateRecordIssueModel[];

  @Field(() => [InvalidCostIssueModel])
  invalidCostRecords!: InvalidCostIssueModel[];

  @Field(() => [MissingMetricIssueModel])
  missingMetricRecords!: MissingMetricIssueModel[];

  @Field(() => [MissingObservationIssueModel])
  missingObservations!: MissingObservationIssueModel[];

  @Field(() => [CasingNormalizationIssueModel])
  casingNormalizations!: CasingNormalizationIssueModel[];
}
