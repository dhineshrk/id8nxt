import { Args, Query, Resolver } from '@nestjs/graphql';
import { AnalyticsService } from '../analytics/analytics.service';
import { MetricsFilterInput, PaginationInput } from './dto/filter.input';
import {
  DashboardOverviewModel,
  DataQualityReportModel,
  OperationalInsightModel,
  ServiceDetailsModel,
  ServiceHealthModel,
  ServiceMetricsPageModel,
} from './models/analytics.model';

@Resolver()
export class AnalyticsResolver {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Query(() => DashboardOverviewModel, {
    description: 'Executive overview KPIs, period comparison, and daily aggregate trends.',
  })
  dashboardOverview(
    @Args('filter', { nullable: true }) filter?: MetricsFilterInput,
  ): DashboardOverviewModel {
    return this.analyticsService.getDashboardOverview(filter) as unknown as DashboardOverviewModel;
  }

  @Query(() => ServiceMetricsPageModel, {
    description: 'Filtered, cleaned daily service metric records with pagination.',
  })
  serviceMetrics(
    @Args('filter', { nullable: true }) filter?: MetricsFilterInput,
    @Args('pagination', { nullable: true }) pagination?: PaginationInput,
  ): ServiceMetricsPageModel {
    const all = this.analyticsService.getServiceMetrics(filter);
    const offset = pagination?.offset ?? 0;
    const limit = pagination?.limit ?? 250;
    return {
      items: all.slice(offset, offset + limit),
      totalCount: all.length,
    };
  }

  @Query(() => ServiceDetailsModel, {
    description: 'Detailed analytics, health score breakdown, and insights for a single service.',
  })
  serviceDetails(
    @Args('service') service: string,
    @Args('filter', { nullable: true }) filter?: MetricsFilterInput,
  ): ServiceDetailsModel {
    return this.analyticsService.getServiceDetails(
      service,
      filter,
    ) as unknown as ServiceDetailsModel;
  }

  @Query(() => [OperationalInsightModel], {
    description: 'Prioritized, deterministic operational intelligence insights.',
  })
  serviceInsights(
    @Args('filter', { nullable: true }) filter?: MetricsFilterInput,
  ): OperationalInsightModel[] {
    return this.analyticsService.getServiceInsights(filter) as unknown as OperationalInsightModel[];
  }

  @Query(() => [ServiceHealthModel], {
    description: 'Per-service health scores, statuses, and cost efficiency metrics.',
  })
  serviceHealth(
    @Args('filter', { nullable: true }) filter?: MetricsFilterInput,
  ): ServiceHealthModel[] {
    return this.analyticsService.getServiceHealth(filter) as unknown as ServiceHealthModel[];
  }

  @Query(() => DataQualityReportModel, {
    description: 'Dataset cleaning summary, rejected duplicates, invalid costs, and missing observations.',
  })
  dataQuality(): DataQualityReportModel {
    return this.analyticsService.getDataQuality() as unknown as DataQualityReportModel;
  }

  @Query(() => [String], {
    description: 'List of normalized service identifiers.',
  })
  availableServices(): string[] {
    return this.analyticsService.getAvailableServices();
  }

  @Query(() => [String], {
    description: 'List of available cloud regions.',
  })
  availableRegions(): string[] {
    return this.analyticsService.getAvailableRegions();
  }
}
