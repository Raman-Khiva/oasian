import { NextRequest, NextResponse } from "next/server"
import { optimizeResumeWithOpenAI, OPENAI_RESUME_MODEL } from "@/lib/openai"
import { ResumeData } from "@/lib/resume-types"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
    const resume: ResumeData = body.resume

    if (!resume) {
      return NextResponse.json(
        { error: "Resume data is required for optimization." },
        { status: 400 }
      )
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        {
          error: "OPENAI_API_KEY is not configured in the server environment.",
          details: "Please ensure OPENAI_API_KEY is defined in .env or apps/web/.env"
        },
        { status: 500 }
      )
    }

    const { improvedResume, feedback } = await optimizeResumeWithOpenAI(resume)

    return NextResponse.json({
      success: true,
      model: OPENAI_RESUME_MODEL,
      improvedResume,
      feedback
    })
  } catch (error: any) {
    console.error("[/api/resume/optimize POST] OpenAI optimize error:", error)
    return NextResponse.json(
      {
        error: "Failed to optimize resume with OpenAI SDK",
        details: error?.message || String(error)
      },
      { status: 500 }
    )
  }
}
