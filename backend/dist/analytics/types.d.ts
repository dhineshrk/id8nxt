export interface RawServiceRecord {
    date: string;
    service: string;
    region: string;
    requests: number | null | undefined;
    errors: number | null | undefined;
    p95_ms: number | null | undefined;
    cost_usd: number | null | undefined;
}
export interface CleanedServiceRecord {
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
    sourceIndex: number;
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
    rawCostUsd: number | null | undefined;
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
export interface CleanedDataset {
    records: CleanedServiceRecord[];
    dataQuality: DataQualityReport;
    services: string[];
    regions: string[];
    dates: string[];
}
