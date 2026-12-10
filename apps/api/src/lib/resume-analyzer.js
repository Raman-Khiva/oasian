const ACTION_VERBS = [
    "led",
    "built",
    "created",
    "designed",
    "developed",
    "implemented",
    "improved",
    "increased",
    "reduced",
    "optimized",
    "launched",
    "managed",
    "delivered",
    "architected",
    "automated",
    "migrated",
    "scaled",
    "shipped",
];
const SKILL_LEXICON = [
    "javascript",
    "typescript",
    "python",
    "java",
    "go",
    "rust",
    "react",
    "next.js",
    "node",
    "nodejs",
    "express",
    "nestjs",
    "vue",
    "angular",
    "svelte",
    "aws",
    "gcp",
    "azure",
    "docker",
    "kubernetes",
    "postgres",
    "postgresql",
    "mysql",
    "mongodb",
    "redis",
    "graphql",
    "rest",
    "sql",
    "html",
    "css",
    "tailwind",
    "prisma",
    "django",
    "flask",
    "fastapi",
    "spring",
    "kotlin",
    "swift",
    "flutter",
    "react native",
    "tensorflow",
    "pytorch",
    "machine learning",
    "ai",
    "llm",
    "ci/cd",
    "git",
    "linux",
    "figma",
];
const SECTION_PATTERNS = [
    { key: "summary", re: /\b(summary|profile|objective|about)\b/i },
    { key: "experience", re: /\b(experience|employment|work history|professional experience)\b/i },
    { key: "education", re: /\b(education|university|college|degree|bachelor|master)\b/i },
    { key: "skills", re: /\b(skills|tech stack|technologies|competencies)\b/i },
    { key: "projects", re: /\b(projects|portfolio|side projects)\b/i },
    { key: "contact", re: /\b(email|phone|linkedin|github|@)\b/i },
];
function clamp(n, min = 0, max = 100) {
    return Math.max(min, Math.min(max, Math.round(n)));
}
function extractEmail(text) {
    return text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] || null;
}
function extractSkills(text) {
    const lower = text.toLowerCase();
    return SKILL_LEXICON.filter((skill) => lower.includes(skill)).slice(0, 20);
}
function extractName(text) {
    const firstLine = text
        .split(/\n/)
        .map((l) => l.trim())
        .find((l) => l && l.length < 60 && !/@/.test(l) && !/summary|resume|curriculum/i.test(l));
    if (!firstLine)
        return null;
    if (/^[A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,3}$/.test(firstLine))
        return firstLine;
    return null;
}
function extractTitle(text) {
    const m = text.match(/\b(software engineer|full[\s-]?stack developer|frontend developer|backend developer|data scientist|product designer|devops engineer|mobile developer|ml engineer)\b/i);
    return m?.[0] || null;
}
export function analyzeResumeText(text) {
    const clean = text.replace(/\r/g, "").trim();
    const lower = clean.toLowerCase();
    const words = clean.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const insights = [];
    const presentSections = SECTION_PATTERNS.filter((s) => s.re.test(clean)).map((s) => s.key);
    const missingSections = SECTION_PATTERNS.map((s) => s.key).filter((k) => !presentSections.includes(k));
    // ATS score: contact + sections + length + formatting signals
    let ats = 40;
    if (extractEmail(clean))
        ats += 12;
    else
        insights.push({
            category: "missing",
            title: "Add a contact email",
            detail: "ATS parsers look for an email address near the top of your resume.",
            severity: "high",
        });
    if (/\bhttps?:\/\/|linkedin\.com|github\.com\b/i.test(clean))
        ats += 8;
    else
        insights.push({
            category: "tip",
            title: "Add LinkedIn or GitHub",
            detail: "A profile link improves discoverability and ATS contact matching.",
            severity: "low",
        });
    ats += Math.min(30, presentSections.length * 5);
    for (const section of missingSections) {
        if (section === "contact")
            continue;
        insights.push({
            category: "missing",
            title: `Missing ${section} section`,
            detail: `Add a clear ${section} heading so ATS systems can categorize your content.`,
            severity: section === "experience" || section === "skills" ? "high" : "medium",
        });
    }
    if (wordCount < 150) {
        ats -= 15;
        insights.push({
            category: "weakness",
            title: "Resume is too short",
            detail: "Most competitive resumes are 300–800 words with concrete role detail.",
            severity: "high",
        });
    }
    else if (wordCount > 1200) {
        ats -= 8;
        insights.push({
            category: "weakness",
            title: "Resume may be too long",
            detail: "Long resumes can dilute keywords. Aim for focused, scannable content.",
            severity: "medium",
        });
    }
    else {
        insights.push({
            category: "strength",
            title: "Solid length for ATS parsing",
            detail: `About ${wordCount} words is in a healthy range for automated screening.`,
            severity: "info",
        });
    }
    // Impact score: action verbs + metrics
    const verbHits = ACTION_VERBS.filter((v) => new RegExp(`\\b${v}\\b`, "i").test(clean)).length;
    const metricHits = (clean.match(/\b\d+%|\$\d|\d+\+|increased by|reduced by|grew by\b/gi) || [])
        .length;
    let impact = 25 + Math.min(40, verbHits * 5) + Math.min(30, metricHits * 8);
    if (verbHits >= 4) {
        insights.push({
            category: "strength",
            title: "Strong action language",
            detail: `Found ${verbHits} impact verbs (led, built, shipped, etc.).`,
            severity: "info",
        });
    }
    else {
        insights.push({
            category: "weakness",
            title: "Weak impact wording",
            detail: "Start bullets with action verbs and quantify outcomes where possible.",
            severity: "medium",
        });
    }
    if (metricHits === 0) {
        impact -= 10;
        insights.push({
            category: "tip",
            title: "Add measurable results",
            detail: "Include metrics like “improved conversion 18%” or “cut latency 40%”.",
            severity: "medium",
        });
    }
    // Skills score
    const skills = extractSkills(clean);
    let skillsScore = Math.min(95, 20 + skills.length * 6);
    if (skills.length >= 6) {
        insights.push({
            category: "strength",
            title: "Recognizable tech skills",
            detail: `Detected skills: ${skills.slice(0, 8).join(", ")}.`,
            severity: "info",
        });
    }
    else {
        insights.push({
            category: "weakness",
            title: "Expand skills keywords",
            detail: "List concrete tools and frameworks recruiters search for in ATS filters.",
            severity: "medium",
        });
    }
    if (!presentSections.includes("skills"))
        skillsScore = Math.max(15, skillsScore - 15);
    // Brevity score: prefer concise lines / bullets
    const lines = clean.split(/\n/).map((l) => l.trim()).filter(Boolean);
    const longLines = lines.filter((l) => l.split(/\s+/).length > 28).length;
    let brevity = 85;
    if (wordCount < 120)
        brevity -= 25;
    if (wordCount > 1000)
        brevity -= 20;
    brevity -= Math.min(30, longLines * 4);
    if (longLines > 3) {
        insights.push({
            category: "tip",
            title: "Shorten long lines",
            detail: "Break dense paragraphs into 1–2 line bullets for faster scanning.",
            severity: "low",
        });
    }
    else {
        insights.push({
            category: "strength",
            title: "Readable structure",
            detail: "Most lines look scannable rather than essay-length.",
            severity: "info",
        });
    }
    const atsScore = clamp(ats);
    const impactScore = clamp(impact);
    const skillsScoreClamped = clamp(skillsScore);
    const brevityScore = clamp(brevity);
    const overallScore = clamp(atsScore * 0.35 + impactScore * 0.3 + skillsScoreClamped * 0.2 + brevityScore * 0.15);
    const fullName = extractName(clean);
    const title = extractTitle(clean);
    const summary = `Overall ${overallScore}/100 — ATS ${atsScore}, impact ${impactScore}, skills ${skillsScoreClamped}, brevity ${brevityScore}. ${skills.length ? `Key skills: ${skills.slice(0, 5).join(", ")}.` : "Add more explicit skill keywords."}`;
    return {
        overallScore,
        atsScore,
        impactScore,
        brevityScore: brevityScore,
        skillsScore: skillsScoreClamped,
        summary,
        insights: insights.slice(0, 12),
        extracted: {
            fullName,
            title,
            skills,
        },
    };
}
