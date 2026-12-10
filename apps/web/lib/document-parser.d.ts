export interface ExtractedDocument {
    text: string;
    pageCount?: number;
}
/**
 * Extracts clean, readable text from uploaded document buffers (PDF, TXT, MD, JSON).
 */
export declare function extractTextFromDocument(buffer: ArrayBuffer | Uint8Array, fileName: string, mimeType?: string): Promise<ExtractedDocument>;
//# sourceMappingURL=document-parser.d.ts.map