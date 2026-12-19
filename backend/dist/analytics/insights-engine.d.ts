import { CleanedServiceRecord, DataQualityReport } from './types';
export type InsightSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
export type InsightCategory = 'LATENCY_INCREASE' | 'ERROR_RATE_INCREASE' | 'PERSISTENT_DEGRADATION' | 'TRAFFIC_SHIFT' | 'COST_ANOMALY' | 'MISSING_DATA' | 'DATA_QUALITY';
export interface OperationalInsight {
    id: string;
    severity: InsightSeverity;
    category: InsightCategory;
    service: string;
    title: string;
    whatHappened: string;
    supportingMetric: string;
    comparisonPeriod: string;
    whyItMatters: string;
    suggestedInvestigation: string;
    detectedAt: string;
    priorityScore: number;
}
export declare function detectOperationalInsights(filteredRecords: CleanedServiceRecord[], expectedDates: string[], dataQuality: DataQualityReport, activeServicesFilter?: string[]): OperationalInsight[];
