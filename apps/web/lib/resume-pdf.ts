import { jsPDF } from "jspdf"
import type { GeneratedResumeContent } from "./resume-types"

/**
 * Builds a clean, ATS-friendly A4 PDF from the generated resume content.
 * Section order matches the preview exactly:
 * top info → skills → education → projects → experience → achievements.
 */

const PAGE = { width: 210, height: 297 }
const MARGIN = { top: 12, right: 14, bottom: 12, left: 14 }
const CONTENT_WIDTH = PAGE.width - MARGIN.left - MARGIN.right

type Rgb = readonly [number, number, number]

const COLOR: Record<"text" | "muted" | "accent" | "rule", Rgb> = {
  text: [24, 24, 27],
  muted: [90, 90, 96],
  accent: [122, 31, 43], // brand maroon
  rule: [205, 190, 192],
}

const LINE = { body: 4.1, bullet: 4.0 }

/**
 * jsPDF's built-in Helvetica only covers WinAnsi. LLM output often contains
 * typographic or non-Latin characters that would render as garbage glyphs,
 * so map the common ones and drop anything else unsupported.
 */
function sanitize(value: string): string {
  return (value || "")
    .replace(/[\u2010\u2011]/g, "-")
    .replace(/[\u2018\u2019\u2032]/g, "'")
    .replace(/[\u201c\u201d\u2033]/g, '"')
    .replace(/\u2026/g, "...")
    .replace(/\u20b9/g, "Rs. ")
    .replace(/\u00a0/g, " ")
    .replace(/[\u200b-\u200d\ufeff]/g, "")
    .replace(/\u2192/g, "->")
    .replace(/\s+/g, " ")
    .replace(/[^\u0020-\u00FF\u2022\u2013\u2014]/g, "")
    .trim()
}

function shortUrl(url: string, max = 46): string {
  const clean = sanitize(url).replace(/^https?:\/\/(www\.)?/i, "")
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean
}

export function buildResumePdf(
  data: GeneratedResumeContent,
  options?: { includeSummary?: boolean }
): jsPDF {
  const doc = new jsPDF({ unit: "mm", format: "a4" })
  let y = MARGIN.top

  const ensureSpace = (needed: number) => {
    if (y + needed > PAGE.height - MARGIN.bottom) {
      doc.addPage()
      y = MARGIN.top
    }
  }

  const setFont = (style: "normal" | "bold" | "italic", size: number, color: Rgb = COLOR.text) => {
    doc.setFont("helvetica", style)
    doc.setFontSize(size)
    doc.setTextColor(color[0], color[1], color[2])
  }

  /** Draws wrapped text and returns nothing; advances y. */
  const paragraph = (value: string, opts?: { x?: number; width?: number; lineHeight?: number }) => {
    const x = opts?.x ?? MARGIN.left
    const width = opts?.width ?? CONTENT_WIDTH
    const lineHeight = opts?.lineHeight ?? LINE.body
    const lines = doc.splitTextToSize(sanitize(value), width) as string[]
    for (const line of lines) {
      ensureSpace(lineHeight)
      doc.text(line, x, y)
      y += lineHeight
    }
  }

  const sectionHeading = (title: string) => {
    ensureSpace(20) // keep the heading with the first lines of its section
    y += 5
    setFont("bold", 10)
    doc.setCharSpace(0.6)
    doc.setTextColor(COLOR.accent[0], COLOR.accent[1], COLOR.accent[2])
    doc.text(title.toUpperCase(), MARGIN.left, y)
    doc.setCharSpace(0)
    y += 1.9
    doc.setDrawColor(COLOR.accent[0], COLOR.accent[1], COLOR.accent[2])
    doc.setLineWidth(0.4)
    doc.line(MARGIN.left, y, PAGE.width - MARGIN.right, y)
    y += 4.6
  }

  const entryTitleRow = (title: string, right?: string) => {
    ensureSpace(6)
    const rightText = right ? sanitize(right) : ""
    const titleSize = 10
    setFont("normal", 8.5, COLOR.muted)
    const rightWidth = rightText ? (doc.getStringUnitWidth(rightText) * 8.5) / 2.835 + 2 : 0
    setFont("bold", titleSize)
    const titleMax = CONTENT_WIDTH - rightWidth
    const titleLines = doc.splitTextToSize(sanitize(title), titleMax) as string[]
    titleLines.forEach((line) => {
      ensureSpace(4.5)
      doc.text(line, MARGIN.left, y)
      y += 4.3
    })
    if (rightText) {
      // right-aligned on the first title line
      setFont("normal", 8.5, COLOR.muted)
      doc.text(rightText, PAGE.width - MARGIN.right, y - 4.3, { align: "right" })
    }
  }

  const subtitle = (value: string) => {
    if (!value) return
    setFont("normal", 9, COLOR.muted)
    paragraph(value, { lineHeight: 4 })
    y += 0.5
  }

  const bulletList = (bullets: string[]) => {
    setFont("normal", 9, COLOR.text)
    for (const bullet of bullets) {
      const lines = doc.splitTextToSize(sanitize(bullet), CONTENT_WIDTH - 5) as string[]
      lines.forEach((line, i) => {
        ensureSpace(LINE.bullet)
        if (i === 0) document_bullet(doc, MARGIN.left + 1, y)
        doc.text(line, MARGIN.left + 5, y)
        y += LINE.bullet
      })
      y += 0.5
    }
  }

  // ── Top info ──────────────────────────────────────────────────────────────
  const { topInfo } = data
  setFont("bold", 21.5)
  doc.setCharSpace(-0.2)
  doc.text(sanitize(topInfo.fullName) || "Candidate", MARGIN.left, y)
  doc.setCharSpace(0)
  y += 6.8

  if (topInfo.title) {
    setFont("normal", 11.5, COLOR.accent)
    paragraph(topInfo.title, { lineHeight: 4.9 })
  }

  const contactParts = [topInfo.email, topInfo.phone, topInfo.location].filter(Boolean).map(sanitize)
  if (contactParts.length > 0) {
    setFont("normal", 8.5, COLOR.muted)
    paragraph(contactParts.join("   •   "), { lineHeight: 4 })
  }
  if (topInfo.links.length > 0) {
    setFont("normal", 8.5, COLOR.muted)
    paragraph(
      topInfo.links.map((l) => `${sanitize(l.label)}: ${shortUrl(l.url)}`).join("   •   "),
      { lineHeight: 4 },
    )
  }

  if (topInfo.summary && options?.includeSummary !== false) {
    y += 2.2
    setFont("italic", 9, COLOR.text)
    paragraph(topInfo.summary, { lineHeight: LINE.body })
  }

  // ── Skills ────────────────────────────────────────────────────────────────
  if (data.skills.length > 0) {
    sectionHeading("Skills")
    setFont("normal", 9)
    paragraph(data.skills.map(sanitize).join(", "))
  }

  // ── Education ─────────────────────────────────────────────────────────────
  if (data.education.length > 0) {
    sectionHeading("Education")
    data.education.forEach((edu) => {
      entryTitleRow(edu.degree, edu.dates)
      subtitle([edu.school, edu.location].filter(Boolean).join(" • "))
      if (edu.details.length > 0) bulletList(edu.details)
      y += 2.2
    })
  }

  // ── Projects ──────────────────────────────────────────────────────────────
  if (data.projects.length > 0) {
    sectionHeading("Projects")
    data.projects.forEach((proj) => {
      entryTitleRow(proj.name)
      if (proj.link) {
        setFont("normal", 8.5, COLOR.muted)
        paragraph(shortUrl(proj.link), { lineHeight: 4 })
      }
      if (proj.techStack.length > 0) {
        setFont("italic", 8.5, COLOR.muted)
        paragraph(proj.techStack.map(sanitize).join(" · "), { lineHeight: 4 })
      }
      if (proj.bullets.length > 0) bulletList(proj.bullets)
      y += 2.2
    })
  }

  // ── Experience (template entries when there is no formal experience) ─────
  if (data.experience.length > 0) {
    sectionHeading("Experience")
    if (!data.hasFormalExperience) {
      setFont("italic", 8.5, COLOR.muted)
      paragraph("No formal work experience yet - project-based experience template.", {
        lineHeight: 4,
      })
      y += 1
    }
    data.experience.forEach((exp) => {
      entryTitleRow(exp.role, exp.dates)
      subtitle([exp.company, exp.location].filter(Boolean).join(" • "))
      if (exp.bullets.length > 0) bulletList(exp.bullets)
      y += 2.2
    })
  }

  // ── Positions of responsibility (only when the resume signals them) ──────
  if (data.positionsOfResponsibility.length > 0) {
    sectionHeading("Positions of Responsibility")
    bulletList(data.positionsOfResponsibility)
  }

  // ── Achievements & contributions ──────────────────────────────────────────
  if (data.achievements.length > 0) {
    sectionHeading("Achievements & Contributions")
    bulletList(data.achievements)
  }

  return doc
}

/** Small filled bullet dot (keeps text baselines aligned). */
function document_bullet(doc: jsPDF, x: number, y: number) {
  doc.setFillColor(122, 31, 43)
  doc.circle(x, y - 1, 0.55, "F")
  doc.setTextColor(COLOR.text[0], COLOR.text[1], COLOR.text[2])
}

export function downloadResumePdf(data: GeneratedResumeContent) {
  // One-page rule: if the resume overflows, drop the summary first (the LLM is
  // also instructed to make that decision) and re-render.
  let doc = buildResumePdf(data)
  if (doc.getNumberOfPages() > 1 && data.topInfo.summary) {
    doc = buildResumePdf(data, { includeSummary: false })
  }
  const name = sanitize(data.topInfo.fullName || "Resume").replace(/[^\w]+/g, "_")
  doc.save(`${name}_Resume.pdf`)
}
