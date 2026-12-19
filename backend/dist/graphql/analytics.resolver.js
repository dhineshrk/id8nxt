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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyticsResolver = void 0;
const graphql_1 = require("@nestjs/graphql");
const analytics_service_1 = require("../analytics/analytics.service");
const filter_input_1 = require("./dto/filter.input");
const analytics_model_1 = require("./models/analytics.model");
let AnalyticsResolver = class AnalyticsResolver {
    analyticsService;
    constructor(analyticsService) {
        this.analyticsService = analyticsService;
    }
    dashboardOverview(filter) {
        return this.analyticsService.getDashboardOverview(filter);
    }
    serviceMetrics(filter, pagination) {
        const all = this.analyticsService.getServiceMetrics(filter);
        const offset = pagination?.offset ?? 0;
        const limit = pagination?.limit ?? 250;
        return {
            items: all.slice(offset, offset + limit),
            totalCount: all.length,
        };
    }
    serviceDetails(service, filter) {
        return this.analyticsService.getServiceDetails(service, filter);
    }
    serviceInsights(filter) {
        return this.analyticsService.getServiceInsights(filter);
    }
    serviceHealth(filter) {
        return this.analyticsService.getServiceHealth(filter);
    }
    dataQuality() {
        return this.analyticsService.getDataQuality();
    }
    availableServices() {
        return this.analyticsService.getAvailableServices();
    }
    availableRegions() {
        return this.analyticsService.getAvailableRegions();
    }
};
exports.AnalyticsResolver = AnalyticsResolver;
__decorate([
    (0, graphql_1.Query)(() => analytics_model_1.DashboardOverviewModel, {
        description: 'Executive overview KPIs, period comparison, and daily aggregate trends.',
    }),
    __param(0, (0, graphql_1.Args)('filter', { nullable: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [filter_input_1.MetricsFilterInput]),
    __metadata("design:returntype", analytics_model_1.DashboardOverviewModel)
], AnalyticsResolver.prototype, "dashboardOverview", null);
__decorate([
    (0, graphql_1.Query)(() => analytics_model_1.ServiceMetricsPageModel, {
        description: 'Filtered, cleaned daily service metric records with pagination.',
    }),
    __param(0, (0, graphql_1.Args)('filter', { nullable: true })),
    __param(1, (0, graphql_1.Args)('pagination', { nullable: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [filter_input_1.MetricsFilterInput,
        filter_input_1.PaginationInput]),
    __metadata("design:returntype", analytics_model_1.ServiceMetricsPageModel)
], AnalyticsResolver.prototype, "serviceMetrics", null);
__decorate([
    (0, graphql_1.Query)(() => analytics_model_1.ServiceDetailsModel, {
        description: 'Detailed analytics, health score breakdown, and insights for a single service.',
    }),
    __param(0, (0, graphql_1.Args)('service')),
    __param(1, (0, graphql_1.Args)('filter', { nullable: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, filter_input_1.MetricsFilterInput]),
    __metadata("design:returntype", analytics_model_1.ServiceDetailsModel)
], AnalyticsResolver.prototype, "serviceDetails", null);
__decorate([
    (0, graphql_1.Query)(() => [analytics_model_1.OperationalInsightModel], {
        description: 'Prioritized, deterministic operational intelligence insights.',
    }),
    __param(0, (0, graphql_1.Args)('filter', { nullable: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [filter_input_1.MetricsFilterInput]),
    __metadata("design:returntype", Array)
], AnalyticsResolver.prototype, "serviceInsights", null);
__decorate([
    (0, graphql_1.Query)(() => [analytics_model_1.ServiceHealthModel], {
        description: 'Per-service health scores, statuses, and cost efficiency metrics.',
    }),
    __param(0, (0, graphql_1.Args)('filter', { nullable: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [filter_input_1.MetricsFilterInput]),
    __metadata("design:returntype", Array)
], AnalyticsResolver.prototype, "serviceHealth", null);
__decorate([
    (0, graphql_1.Query)(() => analytics_model_1.DataQualityReportModel, {
        description: 'Dataset cleaning summary, rejected duplicates, invalid costs, and missing observations.',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", analytics_model_1.DataQualityReportModel)
], AnalyticsResolver.prototype, "dataQuality", null);
__decorate([
    (0, graphql_1.Query)(() => [String], {
        description: 'List of normalized service identifiers.',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Array)
], AnalyticsResolver.prototype, "availableServices", null);
__decorate([
    (0, graphql_1.Query)(() => [String], {
        description: 'List of available cloud regions.',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Array)
], AnalyticsResolver.prototype, "availableRegions", null);
exports.AnalyticsResolver = AnalyticsResolver = __decorate([
    (0, graphql_1.Resolver)(),
    __metadata("design:paramtypes", [analytics_service_1.AnalyticsService])
], AnalyticsResolver);
//# sourceMappingURL=analytics.resolver.js.map