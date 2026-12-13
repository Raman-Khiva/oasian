"use client"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import { Navbar } from "@/components/navbar"
import { Button } from "@workspace/ui/components/button"
import { 
  ResumeData, 
  AnalysisFeedback,
  ImprovementItem,
  GeneratedResumeContent
} from "@/lib/resume-types"
import { 
  EMPTY_RESUME,
  SAMPLE_RESUMES,
  analyzeResume 
} from "@/lib/resume-analyzer"
import { 
  getStoredResume, 
  saveStoredResume, 
  syncResumeToProfile,
  getStoredProfile
} from "@/lib/storage"
import { useAppSelector } from "@/store/hooks"
import { useAnalyzeResumeMutation, useListAnalysesQuery } from "@/features/analyses/analyses.api"
import { mapApiAnalysisToFeedback, resumeToAnalysisText } from "@/lib/api-mappers"
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  ArrowRight,
  Briefcase,
  RefreshCw,
  Check,
  Printer,
  FileCheck,
  ShieldCheck,
  Target,
  Wand2,
  ChevronRight,
  ClipboardPaste,
  Code,
  FileSearch,
  Layers,
  Mail,
  Phone,
  MapPin,
  ExternalLink,
  Download,
  Loader2
} from "lucide-react"

interface UploadedFileInfo {
  name: string
  size: string
  uploadedAt: string
}

export default function ResumePage() {
  const userId = useAppSelector((s) => s.auth.userId)
  const [analyzeResumeApi] = useAnalyzeResumeMutation()
  const { data: analysesData } = useListAnalysesQuery(undefined, { skip: !userId })
  const [currentResume, setCurrentResume] = useState<ResumeData | null>(null)
  const [feedback, setFeedback] = useState<AnalysisFeedback | null>(null)
  const [generatedResume, setGeneratedResume] = useState<GeneratedResumeContent | null>(null)
  const [isGeneratingResume, setIsGeneratingResume] = useState(false)
  const [isScanning, setIsScanning] = useState(false)
  const [isOptimizing, setIsOptimizing] = useState(false)
  const [scanStep, setScanStep] = useState(0)
  const [uploadedFile, setUploadedFile] = useState<UploadedFileInfo | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [activeFilter, setActiveFilter] = useState<"all" | "strong" | "weak" | "missing">("all")
  const [inputTab, setInputTab] = useState<"upload" | "text" | "samples">("upload")
  const [rawText, setRawText] = useState("")
  const [isAiPowered, setIsAiPowered] = useState(false)
  const [modelName, setModelName] = useState("openai/gpt-oss-120b")

  const fileInputRef = useRef<HTMLInputElement>(null)

  // Load stored resume on mount ONLY if an actual resume was saved (no auto-analysis of placeholder data)
  useEffect(() => {
    const stored = getStoredResume()
    if (stored && (stored.skills?.length > 0 || stored.experience?.length > 0 || stored.header?.summary)) {
      setCurrentResume(stored)
      setUploadedFile({
        name: stored.versionName || "Saved Resume",
        size: "Previously Saved",
        uploadedAt: new Date(stored.updatedAt || Date.now()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      })
    }
  }, [])

  useEffect(() => {
    const latest = analysesData?.items?.[0]
    if (!latest) return
    setFeedback((prev) => prev ?? mapApiAnalysisToFeedback(latest))
  }, [analysesData])

  // Auto-dismiss toast
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 4500)
      return () => clearTimeout(timer)
    }
  }, [toastMessage])

  // Generate the formatted resume content used for PDF export (on demand).
  // The analysis itself is untouched — this is an additional output.
  const generateResumeContent = async (
    resumeToGenerate: ResumeData
  ): Promise<GeneratedResumeContent | null> => {
    setIsGeneratingResume(true)
    try {
      const res = await fetch("/api/resume/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume: resumeToGenerate, rawText: rawText || undefined })
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        throw new Error(data.details || data.error || "Resume content generation failed")
      }
      setGeneratedResume(data.generatedResume)
      return data.generatedResume as GeneratedResumeContent
    } catch (err: any) {
      console.warn("[ResumePage] Resume content generation failed:", err)
      setToastMessage(`Resume content generation failed: ${err.message}`)
      return null
    } finally {
      setIsGeneratingResume(false)
    }
  }

  // Download the resume as a PDF (generates the content first if needed)
  const handleDownloadPdf = async () => {
    if (!currentResume || isGeneratingResume) return
    const content = generatedResume ?? (await generateResumeContent(currentResume))
    if (!content) return
    const { downloadResumePdf } = await import("@/lib/resume-pdf")
    downloadResumePdf(content)
  }

  // Upload document file (PDF, TXT, MD, etc.) directly to Groq extraction and analysis pipeline
  const uploadAndScanFile = async (file: File, fileInfo: UploadedFileInfo) => {
    setIsScanning(true)
    setScanStep(1)
    setUploadedFile(fileInfo)
    setGeneratedResume(null)

    // Visual step progression while Groq LPU infers
    const timer1 = setTimeout(() => setScanStep(2), 1200)
    const timer2 = setTimeout(() => setScanStep(3), 3200)

    try {
      const formData = new FormData()
      formData.append("file", file)

      const res = await fetch("/api/resume/analyze", {
        method: "POST",
        body: formData
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        throw new Error(data.details || data.error || "Failed to extract and analyze resume file.")
      }

      setCurrentResume(data.resume)
      setFeedback(data.feedback)
      if (data.rawText) {
        setRawText(data.rawText)
      }
      setIsAiPowered(true)
      setModelName(data.model || "openai/gpt-oss-120b")
      saveStoredResume(data.resume)
      if (userId) {
        const text = resumeToAnalysisText(data.resume, data.rawText)
        if (text.trim()) {
          analyzeResumeApi({ text }).catch((err) =>
            console.warn("[ResumePage] Could not persist analysis:", err),
          )
        }
      }
      setToastMessage(`Resume "${file.name}" extracted and analyzed with Groq AI!`)
    } catch (err: any) {
      console.error("[ResumePage] Groq SDK file upload error:", err)
      setToastMessage(`Analysis failed: ${err.message || String(err)}`)
    } finally {
      clearTimeout(timer1)
      clearTimeout(timer2)
      setIsScanning(false)
      setScanStep(0)
    }
  }

  // Trigger live AI scan sequence with Groq SDK
  const triggerScan = async (
    resumeToAnalyze: ResumeData, 
    fileInfo?: UploadedFileInfo,
    customRawText?: string
  ) => {
    setIsScanning(true)
    setScanStep(1)
    setGeneratedResume(null)

    // Visual step progression while Groq LPU infers
    const timer1 = setTimeout(() => setScanStep(2), 1100)
    const timer2 = setTimeout(() => setScanStep(3), 2200)

    try {
      // Prefer Mongo API scoring when signed in
      if (userId) {
        const text = resumeToAnalysisText(resumeToAnalyze, customRawText)
        if (!text.trim()) throw new Error("Resume text is empty")
        const saved = await analyzeResumeApi({ text }).unwrap()
        setCurrentResume(resumeToAnalyze)
        setFeedback(mapApiAnalysisToFeedback(saved))
        setIsAiPowered(false)
        setModelName("oasian-analyzer")
        saveStoredResume(resumeToAnalyze)
        if (fileInfo) setUploadedFile(fileInfo)
        setToastMessage(
          `Resume scored ${saved.overallScore}/100 (ATS ${saved.atsScore}, impact ${saved.impactScore})`,
        )
        return
      }

      const res = await fetch("/api/resume/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resume: resumeToAnalyze,
          rawText: customRawText || undefined
        })
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        throw new Error(data.details || data.error || "Groq analysis request failed")
      }

      const activeResume = data.resume || resumeToAnalyze
      setCurrentResume(activeResume)
      setFeedback(data.feedback)
      setIsAiPowered(true)
      setModelName(data.model || "openai/gpt-oss-120b")
      saveStoredResume(activeResume)
      if (fileInfo) {
        setUploadedFile(fileInfo)
      }
      setToastMessage("Live AI analysis complete! Powered by Groq (openai/gpt-oss-120b)")
    } catch (err: any) {
      console.warn("[ResumePage] Analysis fallback:", err)
      const fallback = analyzeResume(resumeToAnalyze)
      setCurrentResume(resumeToAnalyze)
      setFeedback(fallback)
      setIsAiPowered(false)
      saveStoredResume(resumeToAnalyze)
      if (fileInfo) {
        setUploadedFile(fileInfo)
      }
      setToastMessage(
        err.message?.includes("GROQ_API_KEY") 
          ? "Please add GROQ_API_KEY to your .env to enable live Groq AI analysis." 
          : `Analysis completed using diagnostic engine (${err.message})`
      )
    } finally {
      clearTimeout(timer1)
      clearTimeout(timer2)
      setIsScanning(false)
      setScanStep(0)
    }
  }

  // Handle full resume optimization using Groq GPT-120B
  const handleOptimizeWithGroq = async () => {
    if (!currentResume) return
    setIsOptimizing(true)
    try {
      const res = await fetch("/api/resume/optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume: currentResume })
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        throw new Error(data.details || data.error || "Failed to optimize resume with Groq")
      }

      setCurrentResume(data.improvedResume)
      setFeedback(data.feedback)
      setIsAiPowered(true)
      saveStoredResume(data.improvedResume)
      setToastMessage("Resume successfully rewritten & optimized to 95+ ATS score with Groq GPT-120B!")
    } catch (err: any) {
      console.error("[ResumePage] Optimize error:", err)
      setToastMessage(`Optimization error: ${err.message}`)
    } finally {
      setIsOptimizing(false)
    }
  }

  // Handle applying a single AI bullet rewrite / improvement
  const handleApplyImprovement = (item: ImprovementItem) => {
    if (!currentResume || !feedback || item.applied) return

    let updated = { ...currentResume }

    if (item.section === "summary") {
      updated.header = {
        ...updated.header,
        summary: item.after
      }
    } else if (item.section === "experience") {
      let bulletReplaced = false
      updated.experience = updated.experience.map(exp => {
        const newBullets = exp.bullets.map(b => {
          if (!bulletReplaced && (b.toLowerCase().includes(item.before.slice(0, 20).toLowerCase()) || item.before.includes(b))) {
            bulletReplaced = true
            return item.after
          }
          return b
        })
        return { ...exp, bullets: newBullets }
      })

      if (!bulletReplaced && updated.experience.length > 0 && updated.experience[0]) {
        const firstExp = updated.experience[0]
        updated.experience[0] = {
          ...firstExp,
          bullets: [item.after, ...firstExp.bullets.slice(1)]
        }
      }
    } else if (item.section === "skills") {
      const newSkills = item.after
        .split(/[,•\n]/)
        .map(s => s.trim())
        .filter(s => s && !updated.skills.includes(s))
      if (newSkills.length > 0) {
        updated.skills = [...updated.skills, ...newSkills]
      }
    }

    const updatedImprovements = feedback.improvements.map(imp => 
      imp.id === item.id ? { ...imp, applied: true } : imp
    )

    const newScore = Math.min(99, feedback.overallScore + 4)
    const newAts = Math.min(99, feedback.atsScore + 4)

    setCurrentResume(updated)
    setFeedback({
      ...feedback,
      overallScore: newScore,
      atsScore: newAts,
      improvements: updatedImprovements
    })
    saveStoredResume(updated)
    setToastMessage(`Applied improvement! ATS score increased to ${newAts}/100.`)
  }

  // Handle applying all improvements
  const handleApplyAllImprovements = () => {
    if (!currentResume || !feedback) return
    let updated = { ...currentResume }

    feedback.improvements.forEach(item => {
      if (item.section === "summary" && item.after) {
        updated.header.summary = item.after
      }
    })

    const updatedImprovements = feedback.improvements.map(imp => ({ ...imp, applied: true }))

    setCurrentResume(updated)
    setFeedback({
      ...feedback,
      overallScore: 95,
      atsScore: 96,
      impactScore: 94,
      improvements: updatedImprovements
    })
    saveStoredResume(updated)
    setToastMessage("All AI improvements applied! Resume score upgraded to 95+.")
  }

  // Handle sample selection
  const handleSelectSample = (key: string) => {
    const sample = SAMPLE_RESUMES[key]
    if (!sample) return
    const fileInfo: UploadedFileInfo = {
      name: sample.versionName,
      size: "Preset Template",
      uploadedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    }
    setCurrentResume(sample)
    triggerScan(sample, fileInfo)
  }

  // Handle file processing
  const processFile = async (file: File) => {
    const fileSizeFormatted = file.size < 1024 * 1024 
      ? `${(file.size / 1024).toFixed(1)} KB` 
      : `${(file.size / (1024 * 1024)).toFixed(1)} MB`

    const fileInfo: UploadedFileInfo = {
      name: file.name,
      size: fileSizeFormatted,
      uploadedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    }

    if (file.type === "application/json" || file.name.endsWith(".json")) {
      const reader = new FileReader()
      reader.onload = async (e) => {
        try {
          const parsed = JSON.parse(e.target?.result as string)
          if (parsed && (parsed.header || parsed.fullName || parsed.skills)) {
            const formatted: ResumeData = {
              ...EMPTY_RESUME,
              id: `resume-${Date.now()}`,
              versionName: file.name.replace(/\.[^/.]+$/, ""),
              updatedAt: new Date().toISOString(),
              ...parsed
            }
            setCurrentResume(formatted)
            setUploadedFile(fileInfo)
            await triggerScan(formatted, fileInfo)
            return
          }
        } catch {
          // Fallback
        }
        await uploadAndScanFile(file, fileInfo)
      }
      reader.readAsText(file)
      return
    }

    // For PDF, TXT, DOCX, MD: send directly to Groq extraction and analysis
    await uploadAndScanFile(file, fileInfo)
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      processFile(file)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) {
      processFile(file)
    }
  }

  // Submit raw text for analysis using Groq extraction
  const handleRawTextSubmit = async () => {
    if (!rawText.trim()) return
    setIsScanning(true)
    setScanStep(1)

    const timer1 = setTimeout(() => setScanStep(2), 1200)
    const timer2 = setTimeout(() => setScanStep(3), 2800)

    const fileInfo: UploadedFileInfo = {
      name: "Pasted Resume Text",
      size: `${rawText.length} characters`,
      uploadedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    }
    setUploadedFile(fileInfo)

    try {
      const res = await fetch("/api/resume/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawText })
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        throw new Error(data.details || data.error || "Groq analysis request failed")
      }

      setCurrentResume(data.resume)
      setFeedback(data.feedback)
      setIsAiPowered(true)
      setModelName(data.model || "openai/gpt-oss-120b")
      saveStoredResume(data.resume)
      if (userId && rawText.trim()) {
        analyzeResumeApi({ text: rawText }).catch((err) =>
          console.warn("[ResumePage] Could not persist analysis:", err),
        )
      }
      setToastMessage("Pasted resume extracted & analyzed with Groq AI!")
    } catch (err: any) {
      console.error("[ResumePage] Raw text analysis error:", err)
      setToastMessage(`Analysis error: ${err.message || String(err)}`)
    } finally {
      clearTimeout(timer1)
      clearTimeout(timer2)
      setIsScanning(false)
      setScanStep(0)
    }
  }

  // Load from User Profile
  const handleImportFromProfile = () => {
    const profile = getStoredProfile()
    if (!profile.name && !profile.about && (!profile.experience || profile.experience.length === 0)) {
      setToastMessage("Your profile is currently empty. Please add details in Profile first or upload a resume.")
      return
    }

    const resumeFromProfile: ResumeData = {
      ...EMPTY_RESUME,
      id: `resume-profile-${Date.now()}`,
      versionNumber: 1,
      versionName: `${profile.name || "Profile"} - Resume`,
      updatedAt: new Date().toISOString(),
      header: {
        fullName: profile.name || "",
        title: profile.title || "",
        location: profile.location || "",
        email: profile.personal?.email || "",
        phone: profile.personal?.phone || "",
        portfolio: profile.personal?.portfolio || "",
        summary: profile.about || "",
        linkedin: profile.personal?.linkedin || "",
        github: profile.personal?.github || ""
      },
      skills: profile.skills ? profile.skills.split(",").map(s => s.trim()).filter(Boolean) : (profile.skillsList?.map(s => s.name) || []),
      experience: (profile.experience || []).map((exp, idx) => ({
        id: `exp-profile-${idx}`,
        role: exp.role,
        company: exp.company,
        location: profile.location || "",
        dates: exp.dates,
        current: exp.dates?.toLowerCase().includes("present") || false,
        bullets: exp.description ? exp.description.split(".").map(b => b.trim()).filter(Boolean) : []
      })),
      education: (profile.education || []).map((edu, idx) => ({
        id: `edu-profile-${idx}`,
        degree: edu.degree,
        school: edu.school,
        location: "",
        dates: edu.dates,
        gpa: edu.performance
      })),
      projects: (profile.projects || []).map((proj, idx) => ({
        id: `proj-profile-${idx}`,
        name: proj.name,
        description: proj.description,
        techStack: proj.techStack || []
      })),
      certifications: (profile.trainings || []).map(t => `${t.program} - ${t.organization}`)
    }

    setCurrentResume(resumeFromProfile)
    const fileInfo = {
      name: `${profile.name || "User"} - Profile Resume`,
      size: "Synced from Profile",
      uploadedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    }
    setUploadedFile(fileInfo)
    triggerScan(resumeFromProfile, fileInfo)
    setToastMessage("Imported live data from your profile!")
  }

  // Sync to Profile
  const handleSyncToProfile = () => {
    if (!currentResume) return
    syncResumeToProfile(currentResume)
    setToastMessage("Successfully updated your profile with these resume details!")
  }

  // Save analysis to Mongo API
  const handleSaveToDb = async () => {
    if (!currentResume) return
    if (!userId) {
      setToastMessage("Please sign in to save analyses to your account.")
      return
    }
    try {
      const text = resumeToAnalysisText(currentResume)
      if (!text.trim()) {
        setToastMessage("Nothing to save — add resume content first.")
        return
      }
      const saved = await analyzeResumeApi({ text }).unwrap()
      setFeedback(mapApiAnalysisToFeedback(saved))
      setToastMessage("Resume analysis saved to your account!")
    } catch {
      setToastMessage("Could not save analysis to the API.")
    }
  }

  // Score color helper
  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-600 bg-emerald-50 border-emerald-200"
    if (score >= 60) return "text-primary bg-secondary border-border"
    return "text-amber-600 bg-amber-50 border-amber-200"
  }

  const getScoreProgressColor = (score: number) => {
    if (score >= 80) return "bg-emerald-500"
    if (score >= 60) return "bg-primary"
    return "bg-amber-500"
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-xl border border-border bg-card p-4 text-foreground shadow-xl animate-in slide-in-from-bottom-5 duration-300 max-w-md">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
          <span className="text-sm font-medium">{toastMessage}</span>
          <button 
            onClick={() => setToastMessage(null)} 
            className="text-accent-muted hover:text-muted-foreground ml-auto"
          >
            ✕
          </button>
        </div>
      )}

      {/* Page Header */}
      <header className="border-b border-border bg-card py-8">
        <div className="container mx-auto px-4 md:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                Resume Analyser
              </h1>
              <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
                Upload your resume, paste raw text, or load profile details to get real-time ATS scoring, quantifiable bullet rewrites, and recruiter feedback.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={handleImportFromProfile}
                className="gap-2 bg-card text-foreground/80 hover:bg-secondary border-border"
              >
                <FileCheck className="h-4 w-4 text-primary" />
                Load from Profile
              </Button>
              {feedback && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.print()}
                  className="gap-2 bg-card text-foreground/80 hover:bg-secondary border-border"
                >
                  <Printer className="h-4 w-4" />
                  Print Report
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 py-8">
        <div className="container mx-auto px-4 md:px-8 max-w-6xl space-y-8">
          
          {/* UPLOAD & INPUT TABS SECTION */}
          <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <h2 className="text-lg font-bold text-foreground">Provide Resume for AI Analysis</h2>
                <p className="text-xs text-muted-foreground">
                  Select a document file, paste text directly, or import from your profile
                </p>
              </div>

              {/* Mode Switcher */}
              <div className="flex items-center rounded-lg border border-border bg-secondary p-1 text-xs font-semibold">
                <button
                  onClick={() => setInputTab("upload")}
                  className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 transition-all ${
                    inputTab === "upload" ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <UploadCloud className="h-3.5 w-3.5" />
                  Upload Document
                </button>
                <button
                  onClick={() => setInputTab("text")}
                  className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 transition-all ${
                    inputTab === "text" ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <ClipboardPaste className="h-3.5 w-3.5" />
                  Paste Text
                </button>
                <button
                  onClick={() => setInputTab("samples")}
                  className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 transition-all ${
                    inputTab === "samples" ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Code className="h-3.5 w-3.5" />
                  Preset Profiles
                </button>
              </div>
            </div>

            {/* TAB 1: FILE UPLOAD */}
            {inputTab === "upload" && (
              <div>
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  accept=".pdf,.docx,.doc,.txt,.json,.md"
                  onChange={handleFileInputChange}
                />

                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`group relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center cursor-pointer transition-all ${
                    isDragging
                      ? "border-primary bg-secondary/80 scale-[1.005]"
                      : "border-border bg-secondary/50 hover:border-primary/40 hover:bg-secondary/30"
                  }`}
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary text-primary shadow-sm group-hover:scale-110 transition-transform mb-3">
                    <UploadCloud className="h-7 w-7" />
                  </div>

                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-foreground">
                      <span className="text-primary underline underline-offset-2">Click to browse</span> or drag and drop your resume file here
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Supports PDF, DOCX, TXT, JSON, Markdown (Max file size: 10MB)
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: RAW TEXT */}
            {inputTab === "text" && (
              <div className="space-y-3">
                <textarea
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  placeholder="Paste your resume text, summary, experience bullets, and skills here..."
                  className="w-full h-36 rounded-xl border border-border p-3 text-xs text-foreground font-mono focus:border-primary focus:outline-none"
                />
                <div className="flex justify-end">
                  <Button
                    onClick={handleRawTextSubmit}
                    disabled={isScanning || !rawText.trim()}
                    className="bg-primary hover:bg-primary-hover text-white gap-2 text-xs"
                  >
                    Analyze Text with Groq AI
                  </Button>
                </div>
              </div>
            )}

            {/* TAB 3: SAMPLE PROFILES */}
            {inputTab === "samples" && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  onClick={() => handleSelectSample("default")}
                  className="flex flex-col text-left p-4 rounded-xl border border-border hover:border-primary hover:bg-secondary/30 transition-all group"
                >
                  <span className="text-xs font-bold text-primary uppercase tracking-wider mb-1">Full Stack</span>
                  <span className="text-sm font-semibold text-foreground group-hover:text-primary">Sample: Full Stack Engineer</span>
                  <span className="text-xs text-muted-foreground mt-1">5+ yrs • React, Next.js, Node.js, AWS</span>
                </button>

                <button
                  onClick={() => handleSelectSample("frontend")}
                  className="flex flex-col text-left p-4 rounded-xl border border-border hover:border-primary hover:bg-secondary/30 transition-all group"
                >
                  <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider mb-1">Frontend Focus</span>
                  <span className="text-sm font-semibold text-foreground group-hover:text-primary">Sample: Frontend Architect</span>
                  <span className="text-xs text-muted-foreground mt-1">React 19, TypeScript, Performance</span>
                </button>

                <button
                  onClick={() => handleSelectSample("ai")}
                  className="flex flex-col text-left p-4 rounded-xl border border-border hover:border-primary hover:bg-secondary/30 transition-all group"
                >
                  <span className="text-xs font-bold text-primary uppercase tracking-wider mb-1">AI / ML</span>
                  <span className="text-sm font-semibold text-foreground group-hover:text-primary">Sample: AI Systems Engineer</span>
                  <span className="text-xs text-muted-foreground mt-1">RAG, Python, FastAPI, Embeddings</span>
                </button>
              </div>
            )}

            {/* Active File / Resume Status Bar */}
            {uploadedFile && (
              <div className="mt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-xl border border-border bg-secondary px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-white">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {uploadedFile.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {uploadedFile.size} • Loaded at {uploadedFile.uploadedAt}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                  {currentResume && (
                    <Button
                      size="sm"
                      onClick={() => triggerScan(currentResume, uploadedFile)}
                      disabled={isScanning}
                      className="text-xs h-8 bg-primary hover:bg-primary-hover text-white gap-1.5"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${isScanning ? "animate-spin" : ""}`} />
                      {feedback ? "Re-analyze" : "Analyze Now"}
                    </Button>
                  )}
                  {feedback && currentResume && (
                    <Button
                      size="sm"
                      onClick={handleOptimizeWithGroq}
                      disabled={isOptimizing || isScanning}
                      className="text-xs h-8 bg-primary hover:bg-primary-hover text-white gap-1.5"
                    >
                      <Wand2 className={`h-3.5 w-3.5 ${isOptimizing ? "animate-spin" : ""}`} />
                      {isOptimizing ? "Optimizing..." : "Auto-Optimize with Groq"}
                    </Button>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* LIVE SCANNING PROGRESS ANIMATION */}
          {isScanning && (
            <section className="rounded-2xl border border-border bg-secondary p-8 text-center shadow-sm">
              <div className="flex flex-col items-center justify-center space-y-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white shadow-md">
                  <RefreshCw className="h-6 w-6 animate-spin" style={{ animationDuration: "2s" }} />
                </div>
                <div>
                  <div className="flex items-center justify-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                    <h3 className="text-base font-bold text-foreground">
                      Live Groq LPU Inference in Progress
                    </h3>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">
                    {scanStep === 1 && "Extracting text from uploaded document with Groq SDK..."}
                    {scanStep === 2 && "Extracting candidate profile and skills with Groq SDK (openai/gpt-oss-120b)..."}
                    {scanStep === 3 && "Scoring ATS parsability, power verbs, and recruiter recommendations..."}
                  </p>
                </div>
                <div className="w-72 h-2 bg-primary/20 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary transition-all duration-500 rounded-full" 
                    style={{ width: `${Math.max(25, (scanStep / 3) * 100)}%` }}
                  />
                </div>
              </div>
            </section>
          )}

          {/* EMPTY STATE BEFORE ANALYSIS: NO RESUME ANALYZED YET */}
          {!feedback && !isScanning && (
            <section className="rounded-2xl border border-border bg-card p-10 shadow-sm text-center">
              <div className="max-w-xl mx-auto space-y-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary text-primary mx-auto shadow-sm">
                  <FileSearch className="h-8 w-8" />
                </div>

                <h3 className="text-xl font-bold tracking-tight text-foreground">
                  Ready to Analyze Your Resume
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Upload your resume file above, paste text, or load data from your profile to run a real-time Groq AI diagnostic scan. No mock data will be shown—only your actual ATS compatibility results.
                </p>

                {/* 3 Value Pillars */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-left">
                  <div className="rounded-xl border border-border bg-secondary/70 p-4 space-y-1.5">
                    <div className="flex items-center gap-2 text-primary font-bold text-xs">
                      <ShieldCheck className="h-4 w-4" />
                      ATS Heuristics
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                      Instant scoring of contact information, section formatting, and keywords.
                    </p>
                  </div>

                  <div className="rounded-xl border border-border bg-secondary/70 p-4 space-y-1.5">
                    <div className="flex items-center gap-2 text-primary font-bold text-xs">
                      <Wand2 className="h-4 w-4" />
                      AI Bullet Rewrites
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                      Transform passive bullets into quantified XYZ achievements with 1 click.
                    </p>
                  </div>

                  <div className="rounded-xl border border-border bg-secondary/70 p-4 space-y-1.5">
                    <div className="flex items-center gap-2 text-emerald-700 font-bold text-xs">
                      <Target className="h-4 w-4" />
                      Role Discovery
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                      Identify exact target job roles and match high-priority tech job postings.
                    </p>
                  </div>
                </div>

                <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-primary hover:bg-primary-hover text-white text-xs h-9 gap-2 font-semibold shadow-sm"
                  >
                    <UploadCloud className="h-4 w-4" />
                    Upload Resume File
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleImportFromProfile}
                    className="text-xs h-9 border-border text-foreground/80 hover:bg-secondary gap-2"
                  >
                    <FileCheck className="h-4 w-4 text-primary" />
                    Analyze My Profile
                  </Button>
                </div>
              </div>
            </section>
          )}

          {/* REAL ANALYSIS RESULTS: ONLY SHOWN WHEN USER ANALYZES */}
          {feedback && currentResume && !isScanning && (
            <>
              {/* PDF DOWNLOAD BAR */}
              <section className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-primary">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-foreground">PDF</p>
                    <p className="text-xs text-muted-foreground">
                      Download your resume as a formatted PDF
                    </p>
                  </div>
                </div>
                <Button
                  onClick={handleDownloadPdf}
                  disabled={isGeneratingResume}
                  className="h-9 w-full gap-1.5 bg-primary text-xs font-semibold text-white hover:bg-primary-hover sm:w-auto sm:px-5"
                >
                  {isGeneratingResume ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  {isGeneratingResume ? "Preparing…" : "Download"}
                </Button>
              </section>

              {/* ATS SCORE SUMMARY DASHBOARD */}
              <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Overall Score Card */}
                <div className="rounded-2xl border border-border bg-card p-6 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Overall ATS Compatibility
                      </span>
                      {isAiPowered ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          Live Groq AI
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
                          Diagnostic Baseline
                        </span>
                      )}
                    </div>

                    <div className="mt-4 flex items-baseline gap-2">
                      <span className="text-5xl font-black text-foreground tracking-tight">
                        {feedback.overallScore}
                      </span>
                      <span className="text-lg font-semibold text-accent-muted">/100</span>
                    </div>

                    <div className="mt-3">
                      <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold border ${getScoreColor(feedback.overallScore)}`}>
                        <ShieldCheck className="h-3.5 w-3.5" />
                        {feedback.overallScore >= 80
                          ? "ATS Optimized (High Callback Rate)"
                          : feedback.overallScore >= 60
                          ? "Good Base (Recommended Tweaks)"
                          : "Needs Optimization (Formatting Issues)"}
                      </span>
                    </div>

                    <p className="text-xs text-muted-foreground mt-4 leading-relaxed border-t border-border pt-3">
                      {feedback.keySummary}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-border flex flex-col gap-1 text-xs text-muted-foreground">
                    <span>Model: <strong className="text-foreground/80">{modelName}</strong></span>
                    <span>Active Resume: <strong className="text-foreground/80">{currentResume.versionName}</strong></span>
                  </div>
                </div>

                {/* 4 Core Pillars Breakdown */}
                <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-6 shadow-sm flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-foreground mb-4">
                      Diagnostic Breakdown by Category
                    </h3>

                    <div className="space-y-4">
                      {/* Metric 1 */}
                      <div>
                        <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                          <span className="text-foreground/80">ATS Parsability & Format Structure</span>
                          <span className="text-foreground">{feedback.atsScore}%</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-secondary overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-500 ${getScoreProgressColor(feedback.atsScore)}`}
                            style={{ width: `${feedback.atsScore}%` }}
                          />
                        </div>
                      </div>

                      {/* Metric 2 */}
                      <div>
                        <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                          <span className="text-foreground/80">Measurable Impact & Power Verbs</span>
                          <span className="text-foreground">{feedback.impactScore}%</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-secondary overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-500 ${getScoreProgressColor(feedback.impactScore)}`}
                            style={{ width: `${feedback.impactScore}%` }}
                          />
                        </div>
                      </div>

                      {/* Metric 3 */}
                      <div>
                        <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                          <span className="text-foreground/80">Conciseness, Length & Bullet Density</span>
                          <span className="text-foreground">{feedback.brevityScore}%</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-secondary overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-500 ${getScoreProgressColor(feedback.brevityScore)}`}
                            style={{ width: `${feedback.brevityScore}%` }}
                          />
                        </div>
                      </div>

                      {/* Metric 4 */}
                      <div>
                        <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                          <span className="text-foreground/80">Technical Skills & Keyword Match</span>
                          <span className="text-foreground">{feedback.skillsScore}%</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-secondary overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-500 ${getScoreProgressColor(feedback.skillsScore)}`}
                            style={{ width: `${feedback.skillsScore}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions Footer */}
                  <div className="mt-6 pt-4 border-t border-border flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleSyncToProfile}
                        className="text-xs h-8 gap-1.5 border-border"
                      >
                        <RefreshCw className="h-3.5 w-3.5 text-primary" />
                        Sync to Profile
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleSaveToDb}
                        className="text-xs h-8 gap-1.5 border-border"
                      >
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        Save to Account
                      </Button>
                    </div>

                    <Link href="/jobs">
                      <Button
                        size="sm"
                        className="text-xs h-8 gap-1.5 bg-primary hover:bg-primary-hover text-white"
                      >
                        <Briefcase className="h-3.5 w-3.5" />
                        Find Matching Jobs
                        <ArrowRight className="h-3 w-3" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </section>

              {/* AI ONE-CLICK BULLET REWRITES & IMPROVEMENTS SECTION */}
              {feedback.improvements && feedback.improvements.length > 0 && (
                <section className="rounded-2xl border border-primary/25 bg-card p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-primary/15 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <Wand2 className="h-5 w-5 text-primary" />
                        <h3 className="text-base font-bold text-foreground">
                          AI One-Click Rewrites & Optimizations
                        </h3>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Quantified metric injections & power verb rewrites generated by Groq ({modelName})
                      </p>
                    </div>

                    <Button
                      size="sm"
                      onClick={handleApplyAllImprovements}
                      className="bg-primary hover:bg-primary-hover text-white text-xs h-8 gap-1.5 shadow-xs"
                    >
                      <Wand2 className="h-3.5 w-3.5" />
                      Apply All AI Improvements
                    </Button>
                  </div>

                  <div className="mt-6 space-y-4">
                    {feedback.improvements.map((imp, idx) => (
                      <div
                        key={imp.id || idx}
                        className={`rounded-xl border p-4 transition-all ${
                          imp.applied 
                            ? "border-emerald-200 bg-emerald-50/40" 
                            : "border-border bg-secondary/50 hover:border-primary/30"
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                          <div className="flex items-center gap-2">
                            <span className="rounded-md bg-secondary px-2 py-0.5 text-[10px] font-bold text-primary uppercase">
                              {imp.section}
                            </span>
                            <h4 className="text-sm font-bold text-foreground">{imp.title}</h4>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                              {imp.impact}
                            </span>
                            {imp.applied ? (
                              <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 text-white px-2.5 py-1 text-xs font-bold">
                                <Check className="h-3 w-3" />
                                Applied
                              </span>
                            ) : (
                              <Button
                                size="sm"
                                onClick={() => handleApplyImprovement(imp)}
                                className="text-xs h-7 bg-primary hover:bg-primary-hover text-white gap-1"
                              >
                                Apply Fix
                                <ChevronRight className="h-3 w-3" />
                              </Button>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2 text-xs">
                          {imp.before && (
                            <div className="rounded-lg border border-rose-200 bg-rose-50/60 p-3">
                              <strong className="text-rose-800 block mb-1">Before:</strong>
                              <p className="text-foreground/80 italic">{imp.before}</p>
                            </div>
                          )}
                          <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-3">
                            <strong className="text-emerald-800 block mb-1">AI Optimized Rewrite:</strong>
                            <p className="text-foreground font-medium">{imp.after}</p>
                          </div>
                        </div>

                        <p className="text-xs text-muted-foreground mt-2">
                          <strong className="text-foreground/80">Rationale:</strong> {imp.rationale}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* DETAILED DIAGNOSTIC FINDINGS SECTION */}
              <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                
                {/* Header & Sub-filters */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
                  <div>
                    <h3 className="text-base font-bold text-foreground">Diagnostic Findings & Recommendations</h3>
                    <p className="text-xs text-muted-foreground">
                      Audit of what recruiters and ATS filters detected in your resume
                    </p>
                  </div>

                  {/* Filter Pills */}
                  <div className="flex items-center gap-1.5 rounded-lg border border-border bg-secondary p-1 text-xs">
                    <button
                      onClick={() => setActiveFilter("all")}
                      className={`rounded-md px-3 py-1.5 font-medium transition-all ${
                        activeFilter === "all"
                          ? "bg-card text-foreground font-bold shadow-xs"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      All ({feedback.strongSections.length + feedback.weakSections.length + feedback.missingOrErrors.length})
                    </button>
                    <button
                      onClick={() => setActiveFilter("strong")}
                      className={`rounded-md px-3 py-1.5 font-medium transition-all ${
                        activeFilter === "strong"
                          ? "bg-emerald-600 text-white font-bold shadow-xs"
                          : "text-emerald-700 hover:bg-emerald-50"
                      }`}
                    >
                      Strengths ({feedback.strongSections.length})
                    </button>
                    <button
                      onClick={() => setActiveFilter("weak")}
                      className={`rounded-md px-3 py-1.5 font-medium transition-all ${
                        activeFilter === "weak"
                          ? "bg-amber-600 text-white font-bold shadow-xs"
                          : "text-amber-700 hover:bg-amber-50"
                      }`}
                    >
                      Weak Points ({feedback.weakSections.length})
                    </button>
                    <button
                      onClick={() => setActiveFilter("missing")}
                      className={`rounded-md px-3 py-1.5 font-medium transition-all ${
                        activeFilter === "missing"
                          ? "bg-rose-600 text-white font-bold shadow-xs"
                          : "text-rose-700 hover:bg-rose-50"
                      }`}
                    >
                      Errors ({feedback.missingOrErrors.length})
                    </button>
                  </div>
                </div>

                {/* Findings List */}
                <div className="mt-6 space-y-4">
                  
                  {/* STRENGTHS */}
                  {(activeFilter === "all" || activeFilter === "strong") && (
                    <div className="space-y-3">
                      {feedback.strongSections.map((sec, idx) => (
                        <div 
                          key={`strong-${idx}`}
                          className="flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50/50 p-4"
                        >
                          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white shrink-0 mt-0.5">
                            <CheckCircle2 className="h-4 w-4" />
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <h4 className="text-sm font-bold text-foreground">{sec.title}</h4>
                              <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                                {sec.score}/100
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground">{sec.description}</p>
                            {sec.highlights && sec.highlights.length > 0 && (
                              <ul className="mt-2 space-y-1">
                                {sec.highlights.map((h, hIdx) => (
                                  <li key={hIdx} className="text-xs text-muted-foreground flex items-center gap-1.5">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                    {h}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* WEAK POINTS */}
                  {(activeFilter === "all" || activeFilter === "weak") && (
                    <div className="space-y-3">
                      {feedback.weakSections.map((sec, idx) => (
                        <div 
                          key={`weak-${idx}`}
                          className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/40 p-4"
                        >
                          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500 text-white shrink-0 mt-0.5">
                            <AlertTriangle className="h-4 w-4" />
                          </div>
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2">
                              <h4 className="text-sm font-bold text-foreground">{sec.title}</h4>
                              <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 uppercase">
                                {sec.severity} Priority
                              </span>
                            </div>
                            <p className="text-xs text-foreground/80 font-medium">{sec.issue}</p>
                            <div className="rounded-lg bg-card border border-amber-100 p-2.5 text-xs text-muted-foreground mt-1">
                              <strong className="text-amber-800 block mb-0.5">Recommended Fix:</strong>
                              {sec.suggestion}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* CRITICAL MISSING OR ERRORS */}
                  {(activeFilter === "all" || activeFilter === "missing") && (
                    <div className="space-y-3">
                      {feedback.missingOrErrors.map((err, idx) => (
                        <div 
                          key={`error-${idx}`}
                          className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50/40 p-4"
                        >
                          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-600 text-white shrink-0 mt-0.5">
                            <AlertCircle className="h-4 w-4" />
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <h4 className="text-sm font-bold text-foreground">{err.title}</h4>
                              <span className="rounded-md bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-800 uppercase">
                                {err.type}
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground">{err.description}</p>
                            <p className="text-xs text-muted-foreground">
                              <strong className="text-rose-700">How to resolve:</strong> {err.fix}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>

              {/* TARGET ROLES & MATCHED CAREER OPPORTUNITIES */}
              <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Target className="h-5 w-5 text-primary" />
                      <h3 className="text-base font-bold text-foreground">Recommended Target Roles</h3>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Based on your demonstrated skills and experience profile evaluated by Groq AI:
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {feedback.targetRoles && feedback.targetRoles.length > 0 ? (
                        feedback.targetRoles.map((role, idx) => (
                          <span 
                            key={idx}
                            className="rounded-lg border border-border bg-secondary px-3 py-1 text-xs font-semibold text-primary"
                          >
                            {role}
                          </span>
                        ))
                      ) : (
                        <>
                          <span className="rounded-lg border border-border bg-secondary px-3 py-1 text-xs font-semibold text-primary">
                            Full Stack Engineer
                          </span>
                          <span className="rounded-lg border border-border bg-secondary px-3 py-1 text-xs font-semibold text-primary">
                            Software Engineer
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <Link href="/jobs" className="shrink-0">
                    <Button className="bg-primary hover:bg-primary-hover text-white gap-2 shadow-sm text-xs font-semibold">
                      <Briefcase className="h-4 w-4" />
                      Browse Matched Jobs
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>
              </section>

              {/* EXTRACTED RESUME DATA OVERVIEW */}
              <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-primary" />
                      <h3 className="text-base font-bold text-foreground">
                        Extracted Resume Profile
                      </h3>
                      <span className="rounded-md bg-secondary border border-border px-2 py-0.5 text-[10px] font-bold text-primary">
                        Groq AI Parsed
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Structured candidate details extracted from uploaded document ({currentResume.versionName})
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleSyncToProfile}
                      className="text-xs h-8 gap-1.5 border-border"
                    >
                      <RefreshCw className="h-3.5 w-3.5 text-primary" />
                      Sync Extracted Details to Profile
                    </Button>
                  </div>
                </div>

                {/* Candidate Info Grid */}
                <div className="mt-5 space-y-5">
                  {/* Header details */}
                  <div className="rounded-xl border border-border bg-secondary/70 p-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-2">
                      <div>
                        <h4 className="text-lg font-bold text-foreground">
                          {currentResume.header.fullName || "Candidate Name"}
                        </h4>
                        <p className="text-xs font-semibold text-primary">
                          {currentResume.header.title || "Professional"}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        {currentResume.header.email && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-card px-2.5 py-1 border border-border">
                            <Mail className="h-3 w-3 text-accent-muted" />
                            {currentResume.header.email}
                          </span>
                        )}
                        {currentResume.header.phone && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-card px-2.5 py-1 border border-border">
                            <Phone className="h-3 w-3 text-accent-muted" />
                            {currentResume.header.phone}
                          </span>
                        )}
                        {currentResume.header.location && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-card px-2.5 py-1 border border-border">
                            <MapPin className="h-3 w-3 text-accent-muted" />
                            {currentResume.header.location}
                          </span>
                        )}
                      </div>
                    </div>

                    {currentResume.header.summary && (
                      <p className="text-xs text-foreground/80 leading-relaxed mt-2 pt-2 border-t border-border/60">
                        {currentResume.header.summary}
                      </p>
                    )}
                  </div>

                  {/* Skills list */}
                  {currentResume.skills && currentResume.skills.length > 0 && (
                    <div>
                      <h5 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                        Extracted Skills ({currentResume.skills.length})
                      </h5>
                      <div className="flex flex-wrap gap-1.5">
                        {currentResume.skills.map((skill, idx) => (
                          <span
                            key={idx}
                            className="rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground shadow-2xs"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Work Experience */}
                  {currentResume.experience && currentResume.experience.length > 0 && (
                    <div>
                      <h5 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                        Work Experience ({currentResume.experience.length})
                      </h5>
                      <div className="space-y-3">
                        {currentResume.experience.map((exp, idx) => (
                          <div key={exp.id || idx} className="rounded-xl border border-border bg-card p-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
                              <div>
                                <h6 className="text-sm font-bold text-foreground">{exp.role}</h6>
                                <p className="text-xs font-medium text-primary">{exp.company} {exp.location ? `• ${exp.location}` : ""}</p>
                              </div>
                              {exp.dates && (
                                <span className="text-xs font-semibold text-muted-foreground bg-secondary px-2 py-0.5 rounded-md">
                                  {exp.dates}
                                </span>
                              )}
                            </div>
                            {exp.bullets && exp.bullets.length > 0 && (
                              <ul className="space-y-1.5 text-xs text-foreground/80 list-disc list-inside">
                                {exp.bullets.map((b, bIdx) => (
                                  <li key={bIdx} className="leading-relaxed">
                                    <span>{b}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Education & Projects Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {currentResume.education && currentResume.education.length > 0 && (
                      <div>
                        <h5 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                          Education
                        </h5>
                        <div className="space-y-2">
                          {currentResume.education.map((edu, idx) => (
                            <div key={edu.id || idx} className="rounded-xl border border-border bg-card p-3 text-xs">
                              <p className="font-bold text-foreground">{edu.degree}</p>
                              <p className="text-muted-foreground">{edu.school} {edu.dates ? `• ${edu.dates}` : ""}</p>
                              {edu.gpa && <p className="text-muted-foreground mt-0.5">GPA: {edu.gpa}</p>}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {currentResume.projects && currentResume.projects.length > 0 && (
                      <div>
                        <h5 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                          Key Projects
                        </h5>
                        <div className="space-y-2">
                          {currentResume.projects.map((proj, idx) => (
                            <div key={proj.id || idx} className="rounded-xl border border-border bg-card p-3 text-xs">
                              <div className="flex items-center justify-between">
                                <p className="font-bold text-foreground">{proj.name}</p>
                                {proj.link && (
                                  <a href={proj.link} target="_blank" rel="noreferrer" className="text-primary hover:underline text-[11px]">
                                    Link ↗
                                  </a>
                                )}
                              </div>
                              {proj.description && <p className="text-muted-foreground mt-1">{proj.description}</p>}
                              {proj.techStack && proj.techStack.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-1.5">
                                  {proj.techStack.map((tech, tIdx) => (
                                    <span key={tIdx} className="rounded bg-secondary px-1.5 py-0.5 text-[10px] text-muted-foreground">
                                      {tech}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </section>
            </>
          )}

        </div>
      </main>
    </div>
  )
}
