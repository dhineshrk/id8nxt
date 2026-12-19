import dayjs from 'dayjs';
import {
  CasingNormalizationIssue,
  CleanedDataset,
  CleanedServiceRecord,
  DataQualityReport,
  DuplicateRecordIssue,
  InvalidCostIssue,
  MissingMetricIssue,
  MissingObservationIssue,
  RawServiceRecord,
} from './types';

function isValidNumber(val: unknown): val is number {
  return typeof val === 'number' && Number.isFinite(val);
}

/**
 * Normalizes a service identifier to lowercase trimmed kebab-case.
 */
export function normalizeServiceName(raw: string): string {
  return (raw ?? '').trim().toLowerCase();
}

/**
 * Deterministically cleans raw service usage records:
 * 1. Normalizes service identifiers and tracks casing corrections.
 * 2. Detects out-of-order source records.
 * 3. Deduplicates by (normalizedService, date), keeping the first canonical record
 *    and preserving rejected duplicates in the data quality audit log.
 * 4. Validates numeric metrics without coercing missing values to zero.
 * 5. Excludes negative or invalid costs from financial aggregations while retaining
 *    valid request/error/latency metrics on the same record.
 * 6. Identifies missing (service, date) observations across the observed date span.
 */
export function cleanServiceDataset(rawRecords: RawServiceRecord[]): CleanedDataset {
  const duplicateRecords: DuplicateRecordIssue[] = [];
  const invalidCostRecords: InvalidCostIssue[] = [];
  const missingMetricRecords: MissingMetricIssue[] = [];
  const casingNormalizations: CasingNormalizationIssue[] = [];

  let outOfOrderRecordsCount = 0;
  let prevRawDate = '';

  const seenByKey = new Map<string, CleanedServiceRecord>();
  const servicePrimaryRegion = new Map<string, string>();
  const allDates = new Set<string>();

  rawRecords.forEach((raw, idx) => {
    const date = (raw.date ?? '').trim();
    const originalService = raw.service ?? '';
    const service = normalizeServiceName(originalService);
    const region = (raw.region ?? '').trim();

    if (prevRawDate && date < prevRawDate) {
      outOfOrderRecordsCount += 1;
    }
    prevRawDate = date;

    if (originalService !== service) {
      casingNormalizations.push({
        originalService,
        normalizedService: service,
        date,
        sourceIndex: idx,
      });
    }

    if (date) {
      allDates.add(date);
    }
    if (service && region && !servicePrimaryRegion.has(service)) {
      servicePrimaryRegion.set(service, region);
    }

    const key = `${service}::${date}`;
    const existing = seenByKey.get(key);

    if (existing) {
      const isExactDuplicate =
        existing.requests === (isValidNumber(raw.requests) ? raw.requests : null) &&
        existing.errors === (isValidNumber(raw.errors) ? raw.errors : null) &&
        existing.p95Ms === (isValidNumber(raw.p95_ms) ? raw.p95_ms : null) &&
        existing.costUsd === (isValidNumber(raw.cost_usd) ? raw.cost_usd : null);

      duplicateRecords.push({
        service,
        date,
        originalService,
        sourceIndex: idx,
        reason: isExactDuplicate
          ? 'Exact duplicate of an earlier record for the same service and date.'
          : 'Conflicting duplicate for the same service and date; retained first canonical record to avoid silent summing.',
        isExactDuplicate,
        keptSourceIndex: existing.sourceIndex,
        requests: isValidNumber(raw.requests) ? raw.requests : null,
        errors: isValidNumber(raw.errors) ? raw.errors : null,
        p95Ms: isValidNumber(raw.p95_ms) ? raw.p95_ms : null,
        costUsd: isValidNumber(raw.cost_usd) ? raw.cost_usd : null,
      });
      return;
    }

    const requests = isValidNumber(raw.requests) && raw.requests >= 0 ? raw.requests : null;
    const errors = isValidNumber(raw.errors) && raw.errors >= 0 ? raw.errors : null;
    const p95Ms = isValidNumber(raw.p95_ms) && raw.p95_ms >= 0 ? raw.p95_ms : null;

    let costUsd: number | null = null;
    let hasValidCost = false;

    if (!isValidNumber(raw.cost_usd)) {
      missingMetricRecords.push({
        service,
        date,
        sourceIndex: idx,
        field: 'cost_usd',
        reason: 'Missing or non-numeric cost_usd; excluded from financial totals.',
      });
    } else if (raw.cost_usd < 0) {
      invalidCostRecords.push({
        service,
        date,
        sourceIndex: idx,
        rawCostUsd: raw.cost_usd,
        reason: `Negative infrastructure cost (${raw.cost_usd}) excluded from financial aggregations.`,
      });
    } else {
      costUsd = raw.cost_usd;
      hasValidCost = true;
    }

    if (requests === null) {
      missingMetricRecords.push({
        service,
        date,
        sourceIndex: idx,
        field: 'requests',
        reason: 'Missing or invalid requests count; not coerced to zero.',
      });
    }
    if (errors === null) {
      missingMetricRecords.push({
        service,
        date,
        sourceIndex: idx,
        field: 'errors',
        reason: 'Missing or invalid errors count; not coerced to zero.',
      });
    }
    if (p95Ms === null) {
      missingMetricRecords.push({
        service,
        date,
        sourceIndex: idx,
        field: 'p95_ms',
        reason: 'Missing p95_ms latency observation; excluded from latency averages rather than treated as 0ms.',
      });
    }

    const cleaned: CleanedServiceRecord = {
      date,
      service,
      originalService,
      region,
      requests,
      errors,
      p95Ms,
      costUsd,
      hasValidCost,
      hasValidP95: p95Ms !== null,
      hasMissingMetric: requests === null || errors === null || p95Ms === null,
      sourceIndex: idx,
    };

    seenByKey.set(key, cleaned);
  });

  // Build sorted full date sequence from min to max observed date
  const sortedObservedDates = Array.from(allDates).sort();
  const dateRangeStart = sortedObservedDates[0] ?? '';
  const dateRangeEnd = sortedObservedDates[sortedObservedDates.length - 1] ?? '';

  const fullDateGrid: string[] = [];
  if (dateRangeStart && dateRangeEnd) {
    let cursor = dayjs(dateRangeStart);
    const end = dayjs(dateRangeEnd);
    while (!cursor.isAfter(end)) {
      fullDateGrid.push(cursor.format('YYYY-MM-DD'));
      cursor = cursor.add(1, 'day');
    }
  }

  const services = Array.from(servicePrimaryRegion.keys()).sort();
  const missingObservations: MissingObservationIssue[] = [];

  for (const service of services) {
    const expectedRegion = servicePrimaryRegion.get(service) ?? 'unknown';
    for (const date of fullDateGrid) {
      if (!seenByKey.has(`${service}::${date}`)) {
        missingObservations.push({
          service,
          date,
          expectedRegion,
        });
      }
    }
  }

  // Sort cleaned records chronologically by date, then service
  const records = Array.from(seenByKey.values()).sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return a.service.localeCompare(b.service);
  });

  const regions = Array.from(new Set(records.map((r) => r.region))).sort();
  const expectedObservations = services.length * fullDateGrid.length;
  const completenessPercent =
    expectedObservations > 0
      ? Number(((records.length / expectedObservations) * 100).toFixed(2))
      : 100;

  const dataQuality: DataQualityReport = {
    totalSourceRecords: rawRecords.length,
    validRecords: records.length,
    duplicateRecordsCount: duplicateRecords.length,
    invalidCostRecordsCount: invalidCostRecords.length,
    missingMetricValuesCount: missingMetricRecords.length,
    missingObservationsCount: missingObservations.length,
    outOfOrderRecordsCount,
    casingNormalizationsCount: casingNormalizations.length,
    completenessPercent,
    dateRangeStart,
    dateRangeEnd,
    expectedObservations,
    cleaningNotes: [
      'Service names are normalized using trim().toLowerCase() so casing variants map to a single canonical service.',
      'Duplicate (service, date) pairs are deduplicated by retaining the first canonical record; rejected rows are preserved for auditability and never summed.',
      'Missing metric values (such as null p95_ms) are preserved as null and excluded from averages rather than coerced to 0.',
      'Negative cost_usd values are excluded from financial aggregations while preserving valid request, error, and latency telemetry on the same row.',
      'Records are deterministically sorted chronologically by (date, service) after ingestion.',
    ],
    duplicateRecords,
    invalidCostRecords,
    missingMetricRecords,
    missingObservations,
    casingNormalizations,
  };

  return {
    records,
    dataQuality,
    services,
    regions,
    dates: fullDateGrid,
  };
}
