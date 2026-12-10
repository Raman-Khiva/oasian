export declare function syncJobsFromProviders(): Promise<{
    fetched: number;
    upserted: number;
    sources: readonly ["remotive", "jobicy"];
}>;
export declare function ensureJobsFresh(minCount?: number): Promise<{
    synced: boolean;
    count: number;
} | {
    fetched: number;
    upserted: number;
    sources: readonly ["remotive", "jobicy"];
    synced: boolean;
    count: number;
}>;
//# sourceMappingURL=job-sync.d.ts.map