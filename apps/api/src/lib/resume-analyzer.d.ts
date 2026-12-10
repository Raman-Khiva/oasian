export type Insight = {
    category: "strength" | "weakness" | "missing" | "tip";
    title: string;
    detail: string;
    severity: "info" | "low" | "medium" | "high";
};
export type AnalysisResult = {
    overallScore: number;
    atsScore: number;
    impactScore: number;
    brevityScore: number;
    skillsScore: number;
    summary: string;
    insights: Insight[];
    extracted: {
        fullName: string | null;
        title: string | null;
        skills: string[];
    };
};
export declare function analyzeResumeText(text: string): AnalysisResult;
//# sourceMappingURL=resume-analyzer.d.ts.map