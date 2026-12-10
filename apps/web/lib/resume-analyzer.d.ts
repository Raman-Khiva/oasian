import { ResumeData, AnalysisFeedback, Job } from "./resume-types";
export declare const EMPTY_RESUME: ResumeData;
export declare const DEFAULT_RESUME: ResumeData;
export declare const SAMPLE_RESUMES: Record<string, ResumeData>;
/**
 * Intelligent Fake Resume Analyser Engine
 * Parses resume structure, evaluates ATS heuristics, action verb strength,
 * metric density, and outputs detailed feedback and improvement roadmap.
 */
export declare function analyzeResume(resume: ResumeData): AnalysisFeedback;
/**
 * Creates an optimized version (v2) considering the points found during analysis.
 */
export declare function createImprovedResume(originalResume: ResumeData, feedback: AnalysisFeedback): {
    improvedResume: ResumeData;
    newFeedback: AnalysisFeedback;
};
/**
 * Match 20 jobs against resume skills, title, and experience.
 * Returns the top 3 best matching jobs along with match percentages.
 */
export declare function matchJobsForResume(resume: ResumeData, jobs: Job[]): {
    top3: Job[];
    scoredJobs: Job[];
};
//# sourceMappingURL=resume-analyzer.d.ts.map