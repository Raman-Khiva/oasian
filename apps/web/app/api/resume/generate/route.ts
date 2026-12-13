import { NextRequest, NextResponse } from "next/server"
import { generateResumeContentWithGroq, GROQ_RESUME_MODEL } from "@/lib/groq"
import { ResumeData } from "@/lib/resume-types"

/**
 * Generates the resume document content (kept separate from /api/resume/analyze
 * so the existing analysis behavior is untouched).
 */
export async function POST(req: NextRequest) {
  try {
    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json(
        {
          error: "GROQ_API_KEY is not configured in the server environment.",
          details: "Please ensure GROQ_API_KEY is defined in apps/web/.env.local or the host environment"
        },
        { status: 500 }
      )
    }

    const body = await req.json().catch(() => ({}))
    const resume: ResumeData | undefined = body.resume
    const rawText: string | undefined =
      typeof body.rawText === "string" && body.rawText.trim() ? body.rawText : undefined
    if (!resume) {
      return NextResponse.json(
        { error: "resume data is required to generate resume content." },
        { status: 400 }
      )
    }

    const generatedResume = await generateResumeContentWithGroq(resume, rawText)

    return NextResponse.json({
      success: true,
      model: GROQ_RESUME_MODEL,
      generatedResume
    })
  } catch (error: any) {
    console.error("[/api/resume/generate POST] Groq generation error:", error)
    return NextResponse.json(
      {
        error: "Failed to generate resume content with Groq SDK",
        details: error?.message || String(error)
      },
      { status: 500 }
    )
  }
}
