"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeServiceName = normalizeServiceName;
exports.cleanServiceDataset = cleanServiceDataset;
const dayjs_1 = __importDefault(require("dayjs"));
function isValidNumber(val) {
    return typeof val === 'number' && Number.isFinite(val);
}
function normalizeServiceName(raw) {
    return (raw ?? '').trim().toLowerCase();
}
function cleanServiceDataset(rawRecords) {
    const duplicateRecords = [];
    const invalidCostRecords = [];
    const missingMetricRecords = [];
    const casingNormalizations = [];
    let outOfOrderRecordsCount = 0;
    let prevRawDate = '';
    const seenByKey = new Map();
    const servicePrimaryRegion = new Map();
    const allDates = new Set();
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
            const isExactDuplicate = existing.requests === (isValidNumber(raw.requests) ? raw.requests : null) &&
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
        let costUsd = null;
        let hasValidCost = false;
        if (!isValidNumber(raw.cost_usd)) {
            missingMetricRecords.push({
                service,
                date,
                sourceIndex: idx,
                field: 'cost_usd',
                reason: 'Missing or non-numeric cost_usd; excluded from financial totals.',
            });
        }
        else if (raw.cost_usd < 0) {
            invalidCostRecords.push({
                service,
                date,
                sourceIndex: idx,
                rawCostUsd: raw.cost_usd,
                reason: `Negative infrastructure cost (${raw.cost_usd}) excluded from financial aggregations.`,
            });
        }
        else {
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
        const cleaned = {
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
    const sortedObservedDates = Array.from(allDates).sort();
    const dateRangeStart = sortedObservedDates[0] ?? '';
    const dateRangeEnd = sortedObservedDates[sortedObservedDates.length - 1] ?? '';
    const fullDateGrid = [];
    if (dateRangeStart && dateRangeEnd) {
        let cursor = (0, dayjs_1.default)(dateRangeStart);
        const end = (0, dayjs_1.default)(dateRangeEnd);
        while (!cursor.isAfter(end)) {
            fullDateGrid.push(cursor.format('YYYY-MM-DD'));
            cursor = cursor.add(1, 'day');
        }
    }
    const services = Array.from(servicePrimaryRegion.keys()).sort();
    const missingObservations = [];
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
    const records = Array.from(seenByKey.values()).sort((a, b) => {
        if (a.date !== b.date)
            return a.date.localeCompare(b.date);
        return a.service.localeCompare(b.service);
    });
    const regions = Array.from(new Set(records.map((r) => r.region))).sort();
    const expectedObservations = services.length * fullDateGrid.length;
    const completenessPercent = expectedObservations > 0
        ? Number(((records.length / expectedObservations) * 100).toFixed(2))
        : 100;
    const dataQuality = {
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
//# sourceMappingURL=data-cleaner.js.map