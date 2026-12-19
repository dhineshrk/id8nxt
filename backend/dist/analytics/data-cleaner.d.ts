import { CleanedDataset, RawServiceRecord } from './types';
export declare function normalizeServiceName(raw: string): string;
export declare function cleanServiceDataset(rawRecords: RawServiceRecord[]): CleanedDataset;
