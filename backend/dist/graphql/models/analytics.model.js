"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DataQualityReportModel = exports.CasingNormalizationIssueModel = exports.MissingObservationIssueModel = exports.MissingMetricIssueModel = exports.InvalidCostIssueModel = exports.DuplicateRecordIssueModel = exports.ServiceDetailsModel = exports.OperationalInsightModel = exports.ServiceHealthModel = exports.ServiceMetricsPageModel = exports.ServiceMetricRecordModel = exports.DashboardOverviewModel = exports.DailyAggregatePointModel = exports.KpiMetricModel = exports.InsightCategoryEnum = exports.InsightSeverityEnum = exports.HealthStatusEnum = void 0;
const graphql_1 = require("@nestjs/graphql");
var HealthStatusEnum;
(function (HealthStatusEnum) {
    HealthStatusEnum["HEALTHY"] = "HEALTHY";
    HealthStatusEnum["WARNING"] = "WARNING";
    HealthStatusEnum["CRITICAL"] = "CRITICAL";
})(HealthStatusEnum || (exports.HealthStatusEnum = HealthStatusEnum = {}));
var InsightSeverityEnum;
(function (InsightSeverityEnum) {
    InsightSeverityEnum["CRITICAL"] = "CRITICAL";
    InsightSeverityEnum["HIGH"] = "HIGH";
    InsightSeverityEnum["MEDIUM"] = "MEDIUM";
    InsightSeverityEnum["LOW"] = "LOW";
})(InsightSeverityEnum || (exports.InsightSeverityEnum = InsightSeverityEnum = {}));
var InsightCategoryEnum;
(function (InsightCategoryEnum) {
    InsightCategoryEnum["LATENCY_INCREASE"] = "LATENCY_INCREASE";
    InsightCategoryEnum["ERROR_RATE_INCREASE"] = "ERROR_RATE_INCREASE";
    InsightCategoryEnum["PERSISTENT_DEGRADATION"] = "PERSISTENT_DEGRADATION";
    InsightCategoryEnum["TRAFFIC_SHIFT"] = "TRAFFIC_SHIFT";
    InsightCategoryEnum["COST_ANOMALY"] = "COST_ANOMALY";
    InsightCategoryEnum["MISSING_DATA"] = "MISSING_DATA";
    InsightCategoryEnum["DATA_QUALITY"] = "DATA_QUALITY";
})(InsightCategoryEnum || (exports.InsightCategoryEnum = InsightCategoryEnum = {}));
(0, graphql_1.registerEnumType)(HealthStatusEnum, { name: 'HealthStatus' });
(0, graphql_1.registerEnumType)(InsightSeverityEnum, { name: 'InsightSeverity' });
(0, graphql_1.registerEnumType)(InsightCategoryEnum, { name: 'InsightCategory' });
let KpiMetricModel = class KpiMetricModel {
    label;
    value;
    previousValue;
    percentageChange;
    status;
    unit;
    contextNote;
};
exports.KpiMetricModel = KpiMetricModel;
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], KpiMetricModel.prototype, "label", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Float),
    __metadata("design:type", Number)
], KpiMetricModel.prototype, "value", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Float, { nullable: true }),
    __metadata("design:type", Object)
], KpiMetricModel.prototype, "previousValue", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Float, { nullable: true }),
    __metadata("design:type", Object)
], KpiMetricModel.prototype, "percentageChange", void 0);
__decorate([
    (0, graphql_1.Field)(() => HealthStatusEnum),
    __metadata("design:type", String)
], KpiMetricModel.prototype, "status", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], KpiMetricModel.prototype, "unit", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], KpiMetricModel.prototype, "contextNote", void 0);
exports.KpiMetricModel = KpiMetricModel = __decorate([
    (0, graphql_1.ObjectType)()
], KpiMetricModel);
let DailyAggregatePointModel = class DailyAggregatePointModel {
    date;
    requests;
    errors;
    errorRatePercent;
    p95Ms;
    costUsd;
    observationCount;
};
exports.DailyAggregatePointModel = DailyAggregatePointModel;
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], DailyAggregatePointModel.prototype, "date", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], DailyAggregatePointModel.prototype, "requests", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], DailyAggregatePointModel.prototype, "errors", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Float),
    __metadata("design:type", Number)
], DailyAggregatePointModel.prototype, "errorRatePercent", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Float, { nullable: true }),
    __metadata("design:type", Object)
], DailyAggregatePointModel.prototype, "p95Ms", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Float),
    __metadata("design:type", Number)
], DailyAggregatePointModel.prototype, "costUsd", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], DailyAggregatePointModel.prototype, "observationCount", void 0);
exports.DailyAggregatePointModel = DailyAggregatePointModel = __decorate([
    (0, graphql_1.ObjectType)()
], DailyAggregatePointModel);
let DashboardOverviewModel = class DashboardOverviewModel {
    totalRequests;
    overallErrorRate;
    infrastructureCost;
    averageP95Latency;
    systemStatus;
    activeServicesCount;
    healthyServicesCount;
    warningServicesCount;
    criticalServicesCount;
    dateRangeStart;
    dateRangeEnd;
    previousPeriodStart;
    previousPeriodEnd;
    dailyTrends;
    lastUpdated;
};
exports.DashboardOverviewModel = DashboardOverviewModel;
__decorate([
    (0, graphql_1.Field)(() => KpiMetricModel),
    __metadata("design:type", KpiMetricModel)
], DashboardOverviewModel.prototype, "totalRequests", void 0);
__decorate([
    (0, graphql_1.Field)(() => KpiMetricModel),
    __metadata("design:type", KpiMetricModel)
], DashboardOverviewModel.prototype, "overallErrorRate", void 0);
__decorate([
    (0, graphql_1.Field)(() => KpiMetricModel),
    __metadata("design:type", KpiMetricModel)
], DashboardOverviewModel.prototype, "infrastructureCost", void 0);
__decorate([
    (0, graphql_1.Field)(() => KpiMetricModel),
    __metadata("design:type", KpiMetricModel)
], DashboardOverviewModel.prototype, "averageP95Latency", void 0);
__decorate([
    (0, graphql_1.Field)(() => HealthStatusEnum),
    __metadata("design:type", String)
], DashboardOverviewModel.prototype, "systemStatus", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], DashboardOverviewModel.prototype, "activeServicesCount", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], DashboardOverviewModel.prototype, "healthyServicesCount", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], DashboardOverviewModel.prototype, "warningServicesCount", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], DashboardOverviewModel.prototype, "criticalServicesCount", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], DashboardOverviewModel.prototype, "dateRangeStart", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], DashboardOverviewModel.prototype, "dateRangeEnd", void 0);
__decorate([
    (0, graphql_1.Field)(() => String, { nullable: true }),
    __metadata("design:type", Object)
], DashboardOverviewModel.prototype, "previousPeriodStart", void 0);
__decorate([
    (0, graphql_1.Field)(() => String, { nullable: true }),
    __metadata("design:type", Object)
], DashboardOverviewModel.prototype, "previousPeriodEnd", void 0);
__decorate([
    (0, graphql_1.Field)(() => [DailyAggregatePointModel]),
    __metadata("design:type", Array)
], DashboardOverviewModel.prototype, "dailyTrends", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], DashboardOverviewModel.prototype, "lastUpdated", void 0);
exports.DashboardOverviewModel = DashboardOverviewModel = __decorate([
    (0, graphql_1.ObjectType)()
], DashboardOverviewModel);
let ServiceMetricRecordModel = class ServiceMetricRecordModel {
    date;
    service;
    originalService;
    region;
    requests;
    errors;
    p95Ms;
    costUsd;
    hasValidCost;
    hasValidP95;
    hasMissingMetric;
};
exports.ServiceMetricRecordModel = ServiceMetricRecordModel;
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], ServiceMetricRecordModel.prototype, "date", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], ServiceMetricRecordModel.prototype, "service", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], ServiceMetricRecordModel.prototype, "originalService", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], ServiceMetricRecordModel.prototype, "region", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int, { nullable: true }),
    __metadata("design:type", Object)
], ServiceMetricRecordModel.prototype, "requests", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int, { nullable: true }),
    __metadata("design:type", Object)
], ServiceMetricRecordModel.prototype, "errors", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Float, { nullable: true }),
    __metadata("design:type", Object)
], ServiceMetricRecordModel.prototype, "p95Ms", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Float, { nullable: true }),
    __metadata("design:type", Object)
], ServiceMetricRecordModel.prototype, "costUsd", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", Boolean)
], ServiceMetricRecordModel.prototype, "hasValidCost", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", Boolean)
], ServiceMetricRecordModel.prototype, "hasValidP95", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", Boolean)
], ServiceMetricRecordModel.prototype, "hasMissingMetric", void 0);
exports.ServiceMetricRecordModel = ServiceMetricRecordModel = __decorate([
    (0, graphql_1.ObjectType)()
], ServiceMetricRecordModel);
let ServiceMetricsPageModel = class ServiceMetricsPageModel {
    items;
    totalCount;
};
exports.ServiceMetricsPageModel = ServiceMetricsPageModel;
__decorate([
    (0, graphql_1.Field)(() => [ServiceMetricRecordModel]),
    __metadata("design:type", Array)
], ServiceMetricsPageModel.prototype, "items", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], ServiceMetricsPageModel.prototype, "totalCount", void 0);
exports.ServiceMetricsPageModel = ServiceMetricsPageModel = __decorate([
    (0, graphql_1.ObjectType)()
], ServiceMetricsPageModel);
let ServiceHealthModel = class ServiceHealthModel {
    service;
    region;
    requests;
    errors;
    errorRatePercent;
    p95Ms;
    costUsd;
    costPer1kRequests;
    healthScore;
    status;
    observedDays;
    expectedDays;
    missingP95Count;
    invalidCostCount;
    reasons;
};
exports.ServiceHealthModel = ServiceHealthModel;
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], ServiceHealthModel.prototype, "service", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], ServiceHealthModel.prototype, "region", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], ServiceHealthModel.prototype, "requests", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], ServiceHealthModel.prototype, "errors", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Float),
    __metadata("design:type", Number)
], ServiceHealthModel.prototype, "errorRatePercent", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Float, { nullable: true }),
    __metadata("design:type", Object)
], ServiceHealthModel.prototype, "p95Ms", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Float),
    __metadata("design:type", Number)
], ServiceHealthModel.prototype, "costUsd", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Float, { nullable: true }),
    __metadata("design:type", Object)
], ServiceHealthModel.prototype, "costPer1kRequests", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], ServiceHealthModel.prototype, "healthScore", void 0);
__decorate([
    (0, graphql_1.Field)(() => HealthStatusEnum),
    __metadata("design:type", String)
], ServiceHealthModel.prototype, "status", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], ServiceHealthModel.prototype, "observedDays", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], ServiceHealthModel.prototype, "expectedDays", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], ServiceHealthModel.prototype, "missingP95Count", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], ServiceHealthModel.prototype, "invalidCostCount", void 0);
__decorate([
    (0, graphql_1.Field)(() => [String]),
    __metadata("design:type", Array)
], ServiceHealthModel.prototype, "reasons", void 0);
exports.ServiceHealthModel = ServiceHealthModel = __decorate([
    (0, graphql_1.ObjectType)()
], ServiceHealthModel);
let OperationalInsightModel = class OperationalInsightModel {
    id;
    severity;
    category;
    service;
    title;
    whatHappened;
    supportingMetric;
    comparisonPeriod;
    whyItMatters;
    suggestedInvestigation;
    detectedAt;
    priorityScore;
};
exports.OperationalInsightModel = OperationalInsightModel;
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], OperationalInsightModel.prototype, "id", void 0);
__decorate([
    (0, graphql_1.Field)(() => InsightSeverityEnum),
    __metadata("design:type", String)
], OperationalInsightModel.prototype, "severity", void 0);
__decorate([
    (0, graphql_1.Field)(() => InsightCategoryEnum),
    __metadata("design:type", String)
], OperationalInsightModel.prototype, "category", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], OperationalInsightModel.prototype, "service", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], OperationalInsightModel.prototype, "title", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], OperationalInsightModel.prototype, "whatHappened", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], OperationalInsightModel.prototype, "supportingMetric", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], OperationalInsightModel.prototype, "comparisonPeriod", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], OperationalInsightModel.prototype, "whyItMatters", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], OperationalInsightModel.prototype, "suggestedInvestigation", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], OperationalInsightModel.prototype, "detectedAt", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], OperationalInsightModel.prototype, "priorityScore", void 0);
exports.OperationalInsightModel = OperationalInsightModel = __decorate([
    (0, graphql_1.ObjectType)()
], OperationalInsightModel);
let ServiceDetailsModel = class ServiceDetailsModel {
    service;
    region;
    status;
    healthScore;
    requests;
    errors;
    errorRatePercent;
    p95Ms;
    costUsd;
    costPer1kRequests;
    observedDays;
    expectedDays;
    missingP95Count;
    invalidCostCount;
    reasons;
    dailyMetrics;
    insights;
    observations;
};
exports.ServiceDetailsModel = ServiceDetailsModel;
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], ServiceDetailsModel.prototype, "service", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], ServiceDetailsModel.prototype, "region", void 0);
__decorate([
    (0, graphql_1.Field)(() => HealthStatusEnum),
    __metadata("design:type", String)
], ServiceDetailsModel.prototype, "status", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], ServiceDetailsModel.prototype, "healthScore", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], ServiceDetailsModel.prototype, "requests", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], ServiceDetailsModel.prototype, "errors", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Float),
    __metadata("design:type", Number)
], ServiceDetailsModel.prototype, "errorRatePercent", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Float, { nullable: true }),
    __metadata("design:type", Object)
], ServiceDetailsModel.prototype, "p95Ms", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Float),
    __metadata("design:type", Number)
], ServiceDetailsModel.prototype, "costUsd", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Float, { nullable: true }),
    __metadata("design:type", Object)
], ServiceDetailsModel.prototype, "costPer1kRequests", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], ServiceDetailsModel.prototype, "observedDays", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], ServiceDetailsModel.prototype, "expectedDays", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], ServiceDetailsModel.prototype, "missingP95Count", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], ServiceDetailsModel.prototype, "invalidCostCount", void 0);
__decorate([
    (0, graphql_1.Field)(() => [String]),
    __metadata("design:type", Array)
], ServiceDetailsModel.prototype, "reasons", void 0);
__decorate([
    (0, graphql_1.Field)(() => [ServiceMetricRecordModel]),
    __metadata("design:type", Array)
], ServiceDetailsModel.prototype, "dailyMetrics", void 0);
__decorate([
    (0, graphql_1.Field)(() => [OperationalInsightModel]),
    __metadata("design:type", Array)
], ServiceDetailsModel.prototype, "insights", void 0);
__decorate([
    (0, graphql_1.Field)(() => [String]),
    __metadata("design:type", Array)
], ServiceDetailsModel.prototype, "observations", void 0);
exports.ServiceDetailsModel = ServiceDetailsModel = __decorate([
    (0, graphql_1.ObjectType)()
], ServiceDetailsModel);
let DuplicateRecordIssueModel = class DuplicateRecordIssueModel {
    service;
    date;
    originalService;
    sourceIndex;
    reason;
    isExactDuplicate;
    keptSourceIndex;
    requests;
    errors;
    p95Ms;
    costUsd;
};
exports.DuplicateRecordIssueModel = DuplicateRecordIssueModel;
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], DuplicateRecordIssueModel.prototype, "service", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], DuplicateRecordIssueModel.prototype, "date", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], DuplicateRecordIssueModel.prototype, "originalService", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], DuplicateRecordIssueModel.prototype, "sourceIndex", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], DuplicateRecordIssueModel.prototype, "reason", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", Boolean)
], DuplicateRecordIssueModel.prototype, "isExactDuplicate", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], DuplicateRecordIssueModel.prototype, "keptSourceIndex", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int, { nullable: true }),
    __metadata("design:type", Object)
], DuplicateRecordIssueModel.prototype, "requests", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int, { nullable: true }),
    __metadata("design:type", Object)
], DuplicateRecordIssueModel.prototype, "errors", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Float, { nullable: true }),
    __metadata("design:type", Object)
], DuplicateRecordIssueModel.prototype, "p95Ms", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Float, { nullable: true }),
    __metadata("design:type", Object)
], DuplicateRecordIssueModel.prototype, "costUsd", void 0);
exports.DuplicateRecordIssueModel = DuplicateRecordIssueModel = __decorate([
    (0, graphql_1.ObjectType)()
], DuplicateRecordIssueModel);
let InvalidCostIssueModel = class InvalidCostIssueModel {
    service;
    date;
    sourceIndex;
    rawCostUsd;
    reason;
};
exports.InvalidCostIssueModel = InvalidCostIssueModel;
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], InvalidCostIssueModel.prototype, "service", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], InvalidCostIssueModel.prototype, "date", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], InvalidCostIssueModel.prototype, "sourceIndex", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Float, { nullable: true }),
    __metadata("design:type", Object)
], InvalidCostIssueModel.prototype, "rawCostUsd", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], InvalidCostIssueModel.prototype, "reason", void 0);
exports.InvalidCostIssueModel = InvalidCostIssueModel = __decorate([
    (0, graphql_1.ObjectType)()
], InvalidCostIssueModel);
let MissingMetricIssueModel = class MissingMetricIssueModel {
    service;
    date;
    sourceIndex;
    field;
    reason;
};
exports.MissingMetricIssueModel = MissingMetricIssueModel;
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], MissingMetricIssueModel.prototype, "service", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], MissingMetricIssueModel.prototype, "date", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], MissingMetricIssueModel.prototype, "sourceIndex", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], MissingMetricIssueModel.prototype, "field", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], MissingMetricIssueModel.prototype, "reason", void 0);
exports.MissingMetricIssueModel = MissingMetricIssueModel = __decorate([
    (0, graphql_1.ObjectType)()
], MissingMetricIssueModel);
let MissingObservationIssueModel = class MissingObservationIssueModel {
    service;
    date;
    expectedRegion;
};
exports.MissingObservationIssueModel = MissingObservationIssueModel;
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], MissingObservationIssueModel.prototype, "service", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], MissingObservationIssueModel.prototype, "date", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], MissingObservationIssueModel.prototype, "expectedRegion", void 0);
exports.MissingObservationIssueModel = MissingObservationIssueModel = __decorate([
    (0, graphql_1.ObjectType)()
], MissingObservationIssueModel);
let CasingNormalizationIssueModel = class CasingNormalizationIssueModel {
    originalService;
    normalizedService;
    date;
    sourceIndex;
};
exports.CasingNormalizationIssueModel = CasingNormalizationIssueModel;
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], CasingNormalizationIssueModel.prototype, "originalService", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], CasingNormalizationIssueModel.prototype, "normalizedService", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], CasingNormalizationIssueModel.prototype, "date", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], CasingNormalizationIssueModel.prototype, "sourceIndex", void 0);
exports.CasingNormalizationIssueModel = CasingNormalizationIssueModel = __decorate([
    (0, graphql_1.ObjectType)()
], CasingNormalizationIssueModel);
let DataQualityReportModel = class DataQualityReportModel {
    totalSourceRecords;
    validRecords;
    duplicateRecordsCount;
    invalidCostRecordsCount;
    missingMetricValuesCount;
    missingObservationsCount;
    outOfOrderRecordsCount;
    casingNormalizationsCount;
    completenessPercent;
    dateRangeStart;
    dateRangeEnd;
    expectedObservations;
    cleaningNotes;
    duplicateRecords;
    invalidCostRecords;
    missingMetricRecords;
    missingObservations;
    casingNormalizations;
};
exports.DataQualityReportModel = DataQualityReportModel;
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], DataQualityReportModel.prototype, "totalSourceRecords", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], DataQualityReportModel.prototype, "validRecords", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], DataQualityReportModel.prototype, "duplicateRecordsCount", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], DataQualityReportModel.prototype, "invalidCostRecordsCount", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], DataQualityReportModel.prototype, "missingMetricValuesCount", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], DataQualityReportModel.prototype, "missingObservationsCount", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], DataQualityReportModel.prototype, "outOfOrderRecordsCount", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], DataQualityReportModel.prototype, "casingNormalizationsCount", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Float),
    __metadata("design:type", Number)
], DataQualityReportModel.prototype, "completenessPercent", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], DataQualityReportModel.prototype, "dateRangeStart", void 0);
__decorate([
    (0, graphql_1.Field)(),
    __metadata("design:type", String)
], DataQualityReportModel.prototype, "dateRangeEnd", void 0);
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], DataQualityReportModel.prototype, "expectedObservations", void 0);
__decorate([
    (0, graphql_1.Field)(() => [String]),
    __metadata("design:type", Array)
], DataQualityReportModel.prototype, "cleaningNotes", void 0);
__decorate([
    (0, graphql_1.Field)(() => [DuplicateRecordIssueModel]),
    __metadata("design:type", Array)
], DataQualityReportModel.prototype, "duplicateRecords", void 0);
__decorate([
    (0, graphql_1.Field)(() => [InvalidCostIssueModel]),
    __metadata("design:type", Array)
], DataQualityReportModel.prototype, "invalidCostRecords", void 0);
__decorate([
    (0, graphql_1.Field)(() => [MissingMetricIssueModel]),
    __metadata("design:type", Array)
], DataQualityReportModel.prototype, "missingMetricRecords", void 0);
__decorate([
    (0, graphql_1.Field)(() => [MissingObservationIssueModel]),
    __metadata("design:type", Array)
], DataQualityReportModel.prototype, "missingObservations", void 0);
__decorate([
    (0, graphql_1.Field)(() => [CasingNormalizationIssueModel]),
    __metadata("design:type", Array)
], DataQualityReportModel.prototype, "casingNormalizations", void 0);
exports.DataQualityReportModel = DataQualityReportModel = __decorate([
    (0, graphql_1.ObjectType)()
], DataQualityReportModel);
//# sourceMappingURL=analytics.model.js.map