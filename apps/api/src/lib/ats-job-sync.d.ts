export declare function syncAtsJobsToDatabase(options?: {
    forceRefresh?: boolean;
}): Promise<{
    fetched: number;
    inserted: number;
    sources: string[];
}>;
export declare function startPeriodicAtsJobSync(): void;
//# sourceMappingURL=ats-job-sync.d.ts.map