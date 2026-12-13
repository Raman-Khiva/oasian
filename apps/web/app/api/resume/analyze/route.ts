import { NextRequest, NextResponse } from "next/server"
import { check, ENGINE_VERSION } from "@veriworkly/ats-engine"
import { extractTextFromDocument } from "@/lib/document-parser"
import { mapAtsReportToFeedback, resumeFromAtsParsed } from "@/lib/ats-engine-report"
import { resumeToAnalysisText } from "@/lib/api-mappers"
import { ResumeData } from "@/lib/resume-types"

function detectFormat(fileName: string, mimeType: string): "pdf" | "docx" | "html" | "text" {
  const name = fileName.toLowerCase()
  if (name.endsWith(".pdf") || mimeType === "application/pdf") return "pdf"
  if (name.endsWith(".docx") || mimeType.includes("wordprocessingml")) return "docx"
  if (name.endsWith(".html") || name.endsWith(".htm") || mimeType === "text/html") return "html"
  return "text"
}

export async function GET() {
  return NextResponse.json({
    status: "ok",
    engine: `ats-engine ${ENGINE_VERSION}`,
    provider: "@veriworkly/ats-engine",
  })
}

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") || ""

    // Case 1: Uploading a file (PDF, TXT, MD, JSON) via multipart/form-data
    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData()
      const file = formData.get("file") as File | null
      if (!file) {
        return NextResponse.json(
          { error: "No file was uploaded in the request." },
          { status: 400 }
        )
      }

      const arrayBuffer = await file.arrayBuffer()
      const { text: rawText } = await extractTextFromDocument(arrayBuffer, file.name, file.type)

      const report = check(rawText, undefined, {
        file: { name: file.name, bytes: file.size, format: detectFormat(file.name, file.type) },
      })

      return NextResponse.json({
        success: true,
        model: `ats-engine ${report.engine.version}`,
        resume: resumeFromAtsParsed(report.parsed, file.name),
        rawText,
        feedback: mapAtsReportToFeedback(report),
      })
    }

    // Case 2: JSON payload (pasted raw text and/or an already structured resume)
    const body = await req.json().catch(() => ({}))
    const rawText: string | undefined =
      typeof body.rawText === "string" && body.rawText.trim() ? body.rawText : undefined
    const resume: ResumeData | undefined = body.resume

    const text = rawText || (resume ? resumeToAnalysisText(resume) : "")
    if (!text.trim()) {
      return NextResponse.json(
        { error: "Resume data or rawText is required for analysis." },
        { status: 400 }
      )
    }

    const report = check(text)

    return NextResponse.json({
      success: true,
      model: `ats-engine ${report.engine.version}`,
      resume: resume ?? resumeFromAtsParsed(report.parsed),
      rawText,
      feedback: mapAtsReportToFeedback(report),
    })
  } catch (error: any) {
    console.error("[/api/resume/analyze POST] ATS engine error:", error)
    return NextResponse.json(
      {
        error: "Failed to analyze resume with the ATS engine",
        details: error?.message || String(error),
      },
      { status: 500 }
    )
  }
}
