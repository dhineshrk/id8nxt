import { AnalyticsService } from '../analytics/analytics.service';
import { MetricsFilterInput, PaginationInput } from './dto/filter.input';
import { DashboardOverviewModel, DataQualityReportModel, OperationalInsightModel, ServiceDetailsModel, ServiceHealthModel, ServiceMetricsPageModel } from './models/analytics.model';
export declare class AnalyticsResolver {
    private readonly analyticsService;
    constructor(analyticsService: AnalyticsService);
    dashboardOverview(filter?: MetricsFilterInput): DashboardOverviewModel;
    serviceMetrics(filter?: MetricsFilterInput, pagination?: PaginationInput): ServiceMetricsPageModel;
    serviceDetails(service: string, filter?: MetricsFilterInput): ServiceDetailsModel;
    serviceInsights(filter?: MetricsFilterInput): OperationalInsightModel[];
    serviceHealth(filter?: MetricsFilterInput): ServiceHealthModel[];
    dataQuality(): DataQualityReportModel;
    availableServices(): string[];
    availableRegions(): string[];
}
