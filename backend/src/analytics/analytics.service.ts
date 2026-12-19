import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import dayjs from 'dayjs';
import { cleanServiceDataset, normalizeServiceName } from './data-cleaner';
import { computeServiceHealthScore, computeWeightedP95, HealthStatus } from './health-score';
import { detectOperationalInsights, OperationalInsight } from './insights-engine';
import { CleanedDataset, CleanedServiceRecord, DataQualityReport, RawServiceRecord } from './types';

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

@Injectable()
export class AnalyticsService {
  private readonly dataset: CleanedDataset;
  private readonly loadedAt: string;

  constructor() {
    const rawRecords = this.loadRawDataset();
    this.dataset = cleanServiceDataset(rawRecords);
    this.loadedAt = new Date().toISOString();
  }

  private loadRawDataset(): RawServiceRecord[] {
    const candidates = [
      process.env.DATASET_PATH,
      path.resolve(process.cwd(), 'service-usage.json'),
      path.resolve(process.cwd(), '../service-usage.json'),
      path.resolve(__dirname, '../../../service-usage.json'),
      path.resolve(__dirname, '../../../../service-usage.json'),
    ].filter((p): p is string => Boolean(p));

    for (const candidate of candidates) {
      if (fs.existsSync(candidate)) {
        const content = fs.readFileSync(candidate, 'utf8');
        return JSON.parse(content) as RawServiceRecord[];
      }
    }

    throw new Error(
      `Could not locate service-usage.json. Checked: ${candidates.join(', ')}`,
    );
  }

  getAvailableServices(): string[] {
    return this.dataset.services;
  }

  getAvailableRegions(): string[] {
    return this.dataset.regions;
  }

  getDataQuality(): DataQualityReport {
    return this.dataset.dataQuality;
  }

  private resolveDateBounds(filter?: AnalyticsFilter): {
    startDate: string;
    endDate: string;
    expectedDates: string[];
    prevStartDate: string | null;
    prevEndDate: string | null;
  } {
    const allDates = this.dataset.dates;
    const minDate = allDates[0] ?? '';
    const maxDate = allDates[allDates.length - 1] ?? '';

    const startDate = filter?.startDate || minDate;
    const endDate = filter?.endDate || maxDate;

    if (startDate && endDate && startDate > endDate) {
      throw new BadRequestException(
        `Invalid date range: startDate (${startDate}) cannot be after endDate (${endDate}).`,
      );
    }

    const expectedDates = allDates.filter((d) => d >= startDate && d <= endDate);
    const spanDays = Math.max(
      1,
      dayjs(endDate).diff(dayjs(startDate), 'day') + 1,
    );

    const prevEnd = dayjs(startDate).subtract(1, 'day');
    const prevStart = prevEnd.subtract(spanDays - 1, 'day');
    const prevStartStr = prevStart.format('YYYY-MM-DD');
    const prevEndStr = prevEnd.format('YYYY-MM-DD');

    const hasPrevData = this.dataset.records.some(
      (r) => r.date >= prevStartStr && r.date <= prevEndStr,
    );

    return {
      startDate,
      endDate,
      expectedDates,
      prevStartDate: hasPrevData ? prevStartStr : null,
      prevEndDate: hasPrevData ? prevEndStr : null,
    };
  }

  private filterRecords(
    filter: AnalyticsFilter | undefined,
    startDate: string,
    endDate: string,
  ): CleanedServiceRecord[] {
    const normalizedServices =
      filter?.services && filter.services.length > 0
        ? new Set(filter.services.map(normalizeServiceName))
        : null;
    const regionSet =
      filter?.regions && filter.regions.length > 0
        ? new Set(filter.regions.map((r) => r.trim()))
        : null;
    const search = filter?.search?.trim().toLowerCase() ?? '';

    return this.dataset.records.filter((r) => {
      if (startDate && r.date < startDate) return false;
      if (endDate && r.date > endDate) return false;
      if (normalizedServices && !normalizedServices.has(r.service)) return false;
      if (regionSet && !regionSet.has(r.region)) return false;
      if (
        search &&
        !r.service.includes(search) &&
        !r.region.toLowerCase().includes(search)
      ) {
        return false;
      }
      return true;
    });
  }

  private aggregatePeriodKpis(records: CleanedServiceRecord[]) {
    const totalRequests = records.reduce((s, r) => s + (r.requests ?? 0), 0);
    const totalErrors = records.reduce((s, r) => s + (r.errors ?? 0), 0);
    const errorRatePercent =
      totalRequests > 0 ? Number(((totalErrors / totalRequests) * 100).toFixed(3)) : 0;
    const totalCostUsd = Number(
      records
        .reduce((s, r) => s + (r.hasValidCost && r.costUsd !== null ? r.costUsd : 0), 0)
        .toFixed(2),
    );
    const weightedP95 = computeWeightedP95(records) ?? 0;
    const validP95Count = records.filter((r) => r.p95Ms !== null).length;
    const validCostCount = records.filter((r) => r.hasValidCost).length;

    return {
      totalRequests,
      totalErrors,
      errorRatePercent,
      totalCostUsd,
      weightedP95,
      validP95Count,
      validCostCount,
    };
  }

  private calcPctChange(current: number, previous: number | null): number | null {
    if (previous === null || previous === 0) return null;
    return Number((((current - previous) / previous) * 100).toFixed(2));
  }

  getDashboardOverview(filter?: AnalyticsFilter): DashboardOverviewResult {
    const { startDate, endDate, expectedDates, prevStartDate, prevEndDate } =
      this.resolveDateBounds(filter);

    const currentRecords = this.filterRecords(filter, startDate, endDate);
    const prevRecords =
      prevStartDate && prevEndDate
        ? this.filterRecords(filter, prevStartDate, prevEndDate)
        : [];

    const curr = this.aggregatePeriodKpis(currentRecords);
    const prev = prevRecords.length > 0 ? this.aggregatePeriodKpis(prevRecords) : null;

    const reqChange = this.calcPctChange(curr.totalRequests, prev?.totalRequests ?? null);
    const errChange = this.calcPctChange(curr.errorRatePercent, prev?.errorRatePercent ?? null);
    const costChange = this.calcPctChange(curr.totalCostUsd, prev?.totalCostUsd ?? null);
    const p95Change = this.calcPctChange(curr.weightedP95, prev?.weightedP95 ?? null);

    // Daily aggregated trends
    const byDate = new Map<string, CleanedServiceRecord[]>();
    for (const r of currentRecords) {
      if (!byDate.has(r.date)) byDate.set(r.date, []);
      byDate.get(r.date)!.push(r);
    }

    const dailyTrends: DailyAggregatePoint[] = Array.from(byDate.keys())
      .sort()
      .map((date) => {
        const dayRecords = byDate.get(date)!;
        const req = dayRecords.reduce((s, r) => s + (r.requests ?? 0), 0);
        const err = dayRecords.reduce((s, r) => s + (r.errors ?? 0), 0);
        const cost = Number(
          dayRecords
            .reduce((s, r) => s + (r.hasValidCost && r.costUsd !== null ? r.costUsd : 0), 0)
            .toFixed(2),
        );
        return {
          date,
          requests: req,
          errors: err,
          errorRatePercent: req > 0 ? Number(((err / req) * 100).toFixed(3)) : 0,
          p95Ms: computeWeightedP95(dayRecords),
          costUsd: cost,
          observationCount: dayRecords.length,
        };
      });

    const healthItems = this.getServiceHealth(filter);
    const healthyServicesCount = healthItems.filter((h) => h.status === 'HEALTHY').length;
    const warningServicesCount = healthItems.filter((h) => h.status === 'WARNING').length;
    const criticalServicesCount = healthItems.filter((h) => h.status === 'CRITICAL').length;

    const systemStatus: HealthStatus =
      criticalServicesCount > 0
        ? 'CRITICAL'
        : warningServicesCount > 0
          ? 'WARNING'
          : 'HEALTHY';

    const errorStatus: HealthStatus =
      curr.errorRatePercent >= 1.5
        ? 'CRITICAL'
        : curr.errorRatePercent >= 0.75 || (errChange !== null && errChange >= 25)
          ? 'WARNING'
          : 'HEALTHY';

    const latencyStatus: HealthStatus =
      curr.weightedP95 >= 500 || (p95Change !== null && p95Change >= 40)
        ? 'CRITICAL'
        : curr.weightedP95 >= 300 || (p95Change !== null && p95Change >= 20)
          ? 'WARNING'
          : 'HEALTHY';

    const costStatus: HealthStatus =
      costChange !== null && costChange >= 35
        ? 'WARNING'
        : 'HEALTHY';

    return {
      totalRequests: {
        label: 'Total Requests',
        value: curr.totalRequests,
        previousValue: prev?.totalRequests ?? null,
        percentageChange: reqChange,
        status: 'HEALTHY',
        unit: 'requests',
        contextNote: `${expectedDates.length} day window across ${healthItems.length} service(s)`,
      },
      overallErrorRate: {
        label: 'Overall Error Rate',
        value: curr.errorRatePercent,
        previousValue: prev?.errorRatePercent ?? null,
        percentageChange: errChange,
        status: errorStatus,
        unit: '%',
        contextNote: `${curr.totalErrors.toLocaleString()} total errors / ${curr.totalRequests.toLocaleString()} requests`,
      },
      infrastructureCost: {
        label: 'Infrastructure Cost',
        value: curr.totalCostUsd,
        previousValue: prev?.totalCostUsd ?? null,
        percentageChange: costChange,
        status: costStatus,
        unit: 'USD',
        contextNote: `Computed from ${curr.validCostCount} valid cost records (negative excluded)`,
      },
      averageP95Latency: {
        label: 'Average P95 Latency',
        value: curr.weightedP95,
        previousValue: prev?.weightedP95 ?? null,
        percentageChange: p95Change,
        status: latencyStatus,
        unit: 'ms',
        contextNote: `Request-weighted across ${curr.validP95Count} valid P95 observations`,
      },
      systemStatus,
      activeServicesCount: healthItems.length,
      healthyServicesCount,
      warningServicesCount,
      criticalServicesCount,
      dateRangeStart: startDate,
      dateRangeEnd: endDate,
      previousPeriodStart: prevStartDate,
      previousPeriodEnd: prevEndDate,
      dailyTrends,
      lastUpdated: this.loadedAt,
    };
  }

  getServiceMetrics(filter?: AnalyticsFilter): CleanedServiceRecord[] {
    const { startDate, endDate } = this.resolveDateBounds(filter);
    return this.filterRecords(filter, startDate, endDate);
  }

  getServiceHealth(filter?: AnalyticsFilter): ServiceHealthItem[] {
    const { startDate, endDate, expectedDates } = this.resolveDateBounds(filter);
    const records = this.filterRecords(filter, startDate, endDate);

    const byService = new Map<string, CleanedServiceRecord[]>();
    for (const r of records) {
      if (!byService.has(r.service)) byService.set(r.service, []);
      byService.get(r.service)!.push(r);
    }

    const items: ServiceHealthItem[] = [];
    for (const [service, svcRecords] of byService.entries()) {
      const priorRecords = this.dataset.records.filter(
        (r) => r.service === service && r.date < startDate,
      );
      const breakdown = computeServiceHealthScore(
        svcRecords,
        expectedDates.length,
        priorRecords.length > 0 ? priorRecords : undefined,
      );

      items.push({
        service,
        region: svcRecords[0]?.region ?? 'unknown',
        requests: breakdown.totalRequests,
        errors: breakdown.totalErrors,
        errorRatePercent: breakdown.errorRatePercent,
        p95Ms: breakdown.weightedP95Ms,
        costUsd: breakdown.totalCostUsd,
        costPer1kRequests: breakdown.costPer1kRequests,
        healthScore: breakdown.score,
        status: breakdown.status,
        observedDays: breakdown.observedDays,
        expectedDays: breakdown.expectedDays,
        missingP95Count: breakdown.missingP95Count,
        invalidCostCount: breakdown.invalidCostCount,
        reasons: breakdown.reasons,
      });
    }

    return items.sort((a, b) => a.healthScore - b.healthScore);
  }

  getServiceInsights(filter?: AnalyticsFilter): OperationalInsight[] {
    const { startDate, endDate, expectedDates } = this.resolveDateBounds(filter);
    const records = this.filterRecords(filter, startDate, endDate);
    const activeServices = Array.from(new Set(records.map((r) => r.service)));

    return detectOperationalInsights(
      records,
      expectedDates,
      this.dataset.dataQuality,
      activeServices,
    );
  }

  getServiceDetails(serviceName: string, filter?: AnalyticsFilter): ServiceDetailsResult {
    const normalized = normalizeServiceName(serviceName);
    if (!this.dataset.services.includes(normalized)) {
      throw new NotFoundException(`Service "${serviceName}" was not found.`);
    }

    const scopedFilter: AnalyticsFilter = {
      ...filter,
      services: [normalized],
    };

    const { startDate, endDate, expectedDates } = this.resolveDateBounds(scopedFilter);
    const dailyMetrics = this.filterRecords(scopedFilter, startDate, endDate);

    if (dailyMetrics.length === 0) {
      throw new NotFoundException(
        `No telemetry records found for "${normalized}" in ${startDate}..${endDate}.`,
      );
    }

    const priorRecords = this.dataset.records.filter(
      (r) => r.service === normalized && r.date < startDate,
    );
    const breakdown = computeServiceHealthScore(
      dailyMetrics,
      expectedDates.length,
      priorRecords.length > 0 ? priorRecords : undefined,
    );

    const insights = detectOperationalInsights(
      dailyMetrics,
      expectedDates,
      this.dataset.dataQuality,
      [normalized],
    );

    const observations: string[] = [];
    if (breakdown.reasons.length > 0) {
      observations.push(...breakdown.reasons);
    } else {
      observations.push(
        `Operating within normal parameters across ${breakdown.observedDays} observed day(s).`,
      );
    }
    if (breakdown.costPer1kRequests !== null) {
      observations.push(
        `Unit cost efficiency: $${breakdown.costPer1kRequests.toFixed(4)} per 1,000 requests.`,
      );
    }

    return {
      service: normalized,
      region: dailyMetrics[0].region,
      status: breakdown.status,
      healthScore: breakdown.score,
      requests: breakdown.totalRequests,
      errors: breakdown.totalErrors,
      errorRatePercent: breakdown.errorRatePercent,
      p95Ms: breakdown.weightedP95Ms,
      costUsd: breakdown.totalCostUsd,
      costPer1kRequests: breakdown.costPer1kRequests,
      observedDays: breakdown.observedDays,
      expectedDays: breakdown.expectedDays,
      missingP95Count: breakdown.missingP95Count,
      invalidCostCount: breakdown.invalidCostCount,
      reasons: breakdown.reasons,
      dailyMetrics,
      insights,
      observations,
    };
  }
}
