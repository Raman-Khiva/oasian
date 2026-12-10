import { EMPTY_PROFILE } from "@/lib/storage";
const WORKPLACE = {
    remote: "Remote",
    hybrid: "Hybrid",
    onsite: "On-site",
};
const JOB_TYPE = {
    full_time: "Full-time",
    part_time: "Part-time",
    internship: "Internship",
    contract: "Contract",
};
export function mapApiAnalysisToFeedback(doc) {
    const insights = doc.insights || [];
    return {
        overallScore: doc.overallScore,
        atsScore: doc.atsScore,
        impactScore: doc.impactScore,
        brevityScore: doc.brevityScore,
        skillsScore: doc.skillsScore,
        keySummary: doc.summary,
        strongSections: insights
            .filter((i) => i.category === "strength")
            .map((i) => ({
            category: i.category,
            score: doc.overallScore,
            title: i.title,
            description: i.detail,
            highlights: [],
        })),
        weakSections: insights
            .filter((i) => i.category === "weakness")
            .map((i) => ({
            category: i.category,
            severity: i.severity || "medium",
            title: i.title,
            issue: i.detail,
            impact: "",
            suggestion: i.detail,
        })),
        missingOrErrors: insights
            .filter((i) => i.category === "missing")
            .map((i, idx) => ({
            id: `missing-${idx}`,
            type: "missing",
            title: i.title,
            description: i.detail,
            fix: i.detail,
        })),
        improvements: [],
        recommendedJobIds: [],
        targetRoles: [],
        analyzedAt: doc.createdAt,
    };
}
export function resumeToAnalysisText(resume, rawText) {
    if (rawText?.trim())
        return rawText.trim();
    return [
        resume.header?.fullName,
        resume.header?.title,
        resume.header?.summary,
        resume.header?.email,
        resume.header?.phone,
        resume.header?.location,
        ...(resume.skills || []),
        ...(resume.experience || []).flatMap((e) => [
            e.role,
            e.company,
            ...(e.bullets || []),
        ]),
        ...(resume.education || []).map((e) => `${e.degree} ${e.school}`),
        ...(resume.projects || []).map((p) => `${p.name} ${p.description}`),
    ]
        .filter(Boolean)
        .join("\n");
}
function dates(start, end, isCurrent) {
    const a = start || "";
    const b = isCurrent ? "Present" : end || "";
    return [a, b].filter(Boolean).join(" - ");
}
export function mapApiJob(job) {
    const tags = [...(job.tags || [])];
    if (job.source && !tags.includes(job.source))
        tags.push(job.source);
    return {
        id: job.id,
        title: job.title,
        company: job.company,
        companyLogo: job.companyLogo || job.company.slice(0, 2).toUpperCase(),
        companyColor: "#7A1F2B",
        location: job.location,
        workplaceType: WORKPLACE[job.workplaceType] || "Remote",
        jobType: JOB_TYPE[job.jobType] || "Full-time",
        salary: job.salary || "Not disclosed",
        experience: job.experience || "Not specified",
        category: job.category || "Full Stack",
        tags,
        matchScore: job.matchScore,
        matchReasons: job.applyUrl ? [`Apply via ${job.source || "listing"}`] : undefined,
        postedDate: job.postedAt
            ? new Date(job.postedAt).toLocaleDateString()
            : "Recently",
        createdAt: job.createdAt || job.postedAt,
        featured: Boolean(job.featured),
        description: job.description,
        responsibilities: job.responsibilities || [],
        requirements: job.requirements || [],
        benefits: job.benefits || [],
        department: job.category || "Engineering",
        applicantCount: 0,
        // extended fields consumed by jobs page via cast
        ...{ applyUrl: job.applyUrl || null, source: job.source || null },
    };
}
export function mapApiProfile(doc) {
    return {
        ...EMPTY_PROFILE,
        name: doc.fullName || "",
        title: doc.headline || "",
        location: doc.location || "",
        about: doc.about || "",
        personal: {
            email: doc.email || "",
            phone: doc.phone || "",
            portfolio: doc.links?.portfolio || "",
            github: doc.links?.github || "",
            linkedin: doc.links?.linkedin || "",
            city: doc.location || "",
        },
        skills: (doc.skills || []).join(", "),
        skillsList: (doc.skills || []).map((name) => ({
            name,
            level: "Intermediate",
        })),
        education: (doc.education || []).map((ed, i) => ({
            id: ed.id || i,
            degree: ed.degree,
            school: ed.institution,
            stream: ed.fieldOfStudy || "",
            dates: dates(ed.startDate, ed.endDate, ed.isCurrent),
            performance: "",
        })),
        experience: (doc.experience || []).map((ex, i) => ({
            id: ex.id || i,
            role: ex.title,
            company: ex.company,
            location: ex.location || "",
            dates: dates(ex.startDate, ex.endDate, ex.isCurrent),
            description: ex.description || "",
            isInternship: false,
        })),
        projects: (doc.projects || []).map((p, i) => ({
            id: p.id || i,
            name: p.name,
            techStack: p.skills || [],
            link: p.url || "",
            dates: dates(p.startDate, p.endDate),
            description: p.description || "",
        })),
    };
}
export function toApiProfileBody(profile, userId) {
    return {
        userId,
        fullName: profile.name || "User",
        headline: profile.title || null,
        about: profile.about || null,
        email: profile.personal?.email || null,
        phone: profile.personal?.phone || null,
        location: profile.location || profile.personal?.city || null,
        links: {
            github: profile.personal?.github || null,
            linkedin: profile.personal?.linkedin || null,
            portfolio: profile.personal?.portfolio || null,
            website: null,
        },
        skills: profile.skillsList?.length
            ? profile.skillsList.map((s) => s.name)
            : profile.skills
                ? profile.skills.split(",").map((s) => s.trim()).filter(Boolean)
                : [],
        education: (profile.education || []).map((ed) => ({
            institution: ed.school,
            degree: ed.degree,
            fieldOfStudy: ed.stream || null,
            startDate: null,
            endDate: null,
            isCurrent: false,
            description: ed.performance || null,
        })),
        experience: [
            ...(profile.experience || []),
            ...(profile.internships || []),
        ].map((ex) => ({
            company: ex.company,
            title: ex.role,
            location: ex.location || null,
            startDate: null,
            endDate: null,
            isCurrent: false,
            description: ex.description || null,
        })),
        projects: (profile.projects || []).map((p) => ({
            name: p.name,
            description: p.description || null,
            url: p.link || null,
            skills: p.techStack || [],
            startDate: null,
            endDate: null,
        })),
    };
}
