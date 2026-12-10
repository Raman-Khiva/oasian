import Groq from "groq-sdk";
import { ResumeData, AnalysisFeedback } from "./resume-types";
export declare const GROQ_RESUME_MODEL: string;
export declare function getGroqClient(): Groq;
/**
 * Extracts structured ResumeData from raw text (e.g. from an uploaded PDF or text file)
 * using Groq SDK and the gpt-oss-120b model.
 */
export declare function extractResumeWithGroq(rawText: string, fileName?: string): Promise<ResumeData>;
/**
 * Analyzes resume data using Groq SDK with the openai/gpt-oss-120b model.
 * Provides live, LLM-powered feedback on ATS parsability, impact metrics,
 * power verbs, keyword density, and actionable rewrite recommendations.
 */
export declare function analyzeResumeWithGroq(resume: ResumeData, rawText?: string): Promise<AnalysisFeedback>;
/**
 * Uses Groq GPT-120B to rewrite and optimize the entire resume into a high-scoring ATS version.
 */
export declare function optimizeResumeWithGroq(resume: ResumeData): Promise<{
    improvedResume: ResumeData;
    feedback: AnalysisFeedback;
}>;
//# sourceMappingURL=groq.d.ts.map