import { cleanServiceDataset, normalizeServiceName } from './data-cleaner';
import { computeServiceHealthScore, computeWeightedP95 } from './health-score';
import { detectOperationalInsights } from './insights-engine';
import { AnalyticsService } from './analytics.service';
import { RawServiceRecord } from './types';

describe('PulseOps Data Cleaning & Analytics Engine', () => {
  it('normalizes service names with casing and whitespace variants', () => {
    expect(normalizeServiceName('Payments-API')).toBe('payments-api');
    expect(normalizeServiceName('  Auth-Api  ')).toBe('auth-api');
  });

  it('detects exact and conflicting duplicates without silently summing them', () => {
    const sample: RawServiceRecord[] = [
      {
        date: '2026-10-12',
        service: 'payments-api',
        region: 'ap-south-1',
        requests: 92895,
        errors: 280,
        p95_ms: 167,
        cost_usd: 92.04,
      },
      {
        date: '2026-10-12',
        service: 'payments-api',
        region: 'ap-south-1',
        requests: 92895,
        errors: 280,
        p95_ms: 167,
        cost_usd: 92.04,
      },
      {
        date: '2026-10-19',
        service: 'payments-api',
        region: 'ap-south-1',
        requests: 95398,
        errors: 445,
        p95_ms: 183,
        cost_usd: 96.98,
      },
      {
        date: '2026-10-19',
        service: 'Payments-API',
        region: 'ap-south-1',
        requests: 588035,
        errors: 737,
        p95_ms: 46,
        cost_usd: 147.03,
      },
    ];

    const cleaned = cleanServiceDataset(sample);
    expect(cleaned.records).toHaveLength(2);
    expect(cleaned.dataQuality.duplicateRecordsCount).toBe(2);
    expect(cleaned.dataQuality.casingNormalizationsCount).toBe(1);
    expect(cleaned.dataQuality.duplicateRecords[0].isExactDuplicate).toBe(true);
    expect(cleaned.dataQuality.duplicateRecords[1].isExactDuplicate).toBe(false);
    // Kept canonical first record, did not sum 95398 + 588035
    const oct19 = cleaned.records.find((r) => r.date === '2026-10-19');
    expect(oct19?.requests).toBe(95398);
  });

  it('handles missing p95_ms without coercing to zero', () => {
    const sample: RawServiceRecord[] = [
      {
        date: '2026-10-01',
        service: 'auth-api',
        region: 'ap-south-1',
        requests: 100000,
        errors: 200,
        p95_ms: 100,
        cost_usd: 40,
      },
      {
        date: '2026-10-02',
        service: 'auth-api',
        region: 'ap-south-1',
        requests: 100000,
        errors: 200,
        p95_ms: null,
        cost_usd: 40,
      },
    ];

    const cleaned = cleanServiceDataset(sample);
    expect(cleaned.dataQuality.missingMetricValuesCount).toBe(1);
    expect(cleaned.records[1].p95Ms).toBeNull();
    // Weighted P95 must be 100ms, NOT (100 + 0) / 2 = 50ms
    expect(computeWeightedP95(cleaned.records)).toBe(100);
  });

  it('excludes negative infrastructure costs from financial aggregations', () => {
    const sample: RawServiceRecord[] = [
      {
        date: '2026-10-08',
        service: 'search',
        region: 'ap-southeast-1',
        requests: 200000,
        errors: 1000,
        p95_ms: 250,
        cost_usd: 100,
      },
      {
        date: '2026-10-09',
        service: 'search',
        region: 'ap-southeast-1',
        requests: 200000,
        errors: 1000,
        p95_ms: 250,
        cost_usd: -130.28,
      },
    ];

    const cleaned = cleanServiceDataset(sample);
    expect(cleaned.dataQuality.invalidCostRecordsCount).toBe(1);
    expect(cleaned.records[1].hasValidCost).toBe(false);
    expect(cleaned.records[1].costUsd).toBeNull();

    const health = computeServiceHealthScore(cleaned.records, 2);
    expect(health.totalCostUsd).toBe(100);
    expect(health.invalidCostCount).toBe(1);
  });

  it('calculates overall error rate from total errors / total requests rather than averaging percentages', () => {
    const sample: RawServiceRecord[] = [
      {
        date: '2026-10-01',
        service: 'web-gateway',
        region: 'ap-south-1',
        requests: 1000,
        errors: 100, // 10%
        p95_ms: 40,
        cost_usd: 10,
      },
      {
        date: '2026-10-02',
        service: 'web-gateway',
        region: 'ap-south-1',
        requests: 99000,
        errors: 100, // 0.101%
        p95_ms: 40,
        cost_usd: 10,
      },
    ];

    const cleaned = cleanServiceDataset(sample);
    const health = computeServiceHealthScore(cleaned.records, 2);
    // 200 / 100,000 = 0.2% (NOT (10% + 0.101%) / 2 = 5.05%)
    expect(health.errorRatePercent).toBe(0.2);
  });

  it('penalizes missing metrics in health score so missing data is never silently healthy', () => {
    const sample: RawServiceRecord[] = [
      {
        date: '2026-10-01',
        service: 'media-resize',
        region: 'us-east-1',
        requests: 50000,
        errors: 50,
        p95_ms: null,
        cost_usd: 50,
      },
    ];

    const cleaned = cleanServiceDataset(sample);
    const health = computeServiceHealthScore(cleaned.records, 2); // 1 missing day + 1 missing p95
    expect(health.score).toBeLessThan(100);
    expect(health.reasons.length).toBeGreaterThan(0);
  });

  describe('Integration with actual service-usage.json dataset', () => {
    const service = new AnalyticsService();

    it('reports exact data quality counts for service-usage.json', () => {
      const dq = service.getDataQuality();
      expect(dq.totalSourceRecords).toBe(241);
      expect(dq.validRecords).toBe(239);
      expect(dq.duplicateRecordsCount).toBe(2);
      expect(dq.invalidCostRecordsCount).toBe(1);
      expect(dq.missingMetricValuesCount).toBe(2);
      expect(dq.missingObservationsCount).toBe(1);
      expect(dq.outOfOrderRecordsCount).toBe(1);
      expect(dq.casingNormalizationsCount).toBe(1);
    });

    it('detects search service degradation dynamically as CRITICAL', () => {
      const health = service.getServiceHealth();
      const searchHealth = health.find((h) => h.service === 'search');
      expect(searchHealth).toBeDefined();
      expect(searchHealth?.status).toBe('CRITICAL');
      expect(searchHealth!.healthScore).toBeLessThan(55);

      const insights = service.getServiceInsights();
      const searchCritical = insights.filter(
        (i) => i.service === 'search' && i.severity === 'CRITICAL',
      );
      expect(searchCritical.length).toBeGreaterThanOrEqual(2);
      expect(searchCritical.some((i) => i.category === 'LATENCY_INCREASE')).toBe(true);
      expect(searchCritical.some((i) => i.category === 'ERROR_RATE_INCREASE')).toBe(true);
    });

    it('supports date filtering with previous period comparison', () => {
      const overview = service.getDashboardOverview({
        startDate: '2026-10-16',
        endDate: '2026-10-30',
      });
      expect(overview.dateRangeStart).toBe('2026-10-16');
      expect(overview.dateRangeEnd).toBe('2026-10-30');
      expect(overview.previousPeriodStart).toBe('2026-10-01');
      expect(overview.previousPeriodEnd).toBe('2026-10-15');
      expect(overview.averageP95Latency.percentageChange).toBeGreaterThan(0);
    });

    it('throws BadRequestException for inverted date ranges', () => {
      expect(() =>
        service.getDashboardOverview({
          startDate: '2026-10-25',
          endDate: '2026-10-10',
        }),
      ).toThrow();
    });

    it('detects insights when passed synthetic degradation data', () => {
      const raw: RawServiceRecord[] = [
        { date: '2026-10-01', service: 'api', region: 'us-east-1', requests: 10000, errors: 50, p95_ms: 100, cost_usd: 10 },
        { date: '2026-10-02', service: 'api', region: 'us-east-1', requests: 10000, errors: 50, p95_ms: 105, cost_usd: 10 },
        { date: '2026-10-03', service: 'api', region: 'us-east-1', requests: 10000, errors: 50, p95_ms: 102, cost_usd: 10 },
        { date: '2026-10-04', service: 'api', region: 'us-east-1', requests: 10000, errors: 250, p95_ms: 350, cost_usd: 10 },
        { date: '2026-10-05', service: 'api', region: 'us-east-1', requests: 10000, errors: 300, p95_ms: 420, cost_usd: 10 },
        { date: '2026-10-06', service: 'api', region: 'us-east-1', requests: 10000, errors: 350, p95_ms: 500, cost_usd: 10 },
      ];
      const cleaned = cleanServiceDataset(raw);
      const insights = detectOperationalInsights(cleaned.records, cleaned.dates, cleaned.dataQuality);
      expect(insights.some((i) => i.category === 'LATENCY_INCREASE')).toBe(true);
      expect(insights.some((i) => i.category === 'ERROR_RATE_INCREASE')).toBe(true);
      expect(insights.some((i) => i.category === 'PERSISTENT_DEGRADATION')).toBe(true);
    });
  });
});
