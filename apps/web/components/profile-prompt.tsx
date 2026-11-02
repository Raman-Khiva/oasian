"use client"

import { useState, useEffect } from "react"
import { useUser } from "@clerk/nextjs"
import { usePathname, useRouter } from "next/navigation"
import { Button } from "@workspace/ui/components/button"
import {
  getStoredProfile,
  saveStoredProfile,
  calculateProfileCompleteness,
  ProfileData
} from "@/lib/storage"
import { useAppSelector } from "@/store/hooks"
import { useGetProfileQuery, useUpsertProfileMutation } from "@/features/profile/profile.api"
import { mapApiProfile, toApiProfileBody } from "@/lib/api-mappers"
import {
  User,
  ArrowRight,
  X,
  CheckCircle2,
  AlertCircle,
  GraduationCap,
  Briefcase,
  Code2,
  ChevronRight
} from "lucide-react"

const SESSION_REMINDER_KEY = "oasian_profile_prompt_skipped"

export function ProfilePrompt() {
  const { isSignedIn, user, isLoaded } = useUser()
  const pathname = usePathname()
  const router = useRouter()
  const userId = useAppSelector((s) => s.auth.userId)
  const { data: apiProfile, isSuccess } = useGetProfileQuery(undefined, {
    skip: !userId || !isSignedIn,
  })
  const [upsertProfile] = useUpsertProfileMutation()

  const [profile, setProfile] = useState<ProfileData>(getStoredProfile())
  const [showNameModal, setShowNameModal] = useState(false)
  const [showCompletionModal, setShowCompletionModal] = useState(false)
  const [fullNameInput, setFullNameInput] = useState("")
  const [savingName, setSavingName] = useState(false)
  const [nameError, setNameError] = useState<string | null>(null)

  // Sync profile data on mount and listen to storage updates
  useEffect(() => {
    const handleProfileUpdate = () => {
      setProfile(getStoredProfile())
    }
    window.addEventListener("oasian-profile-updated", handleProfileUpdate)
    return () => window.removeEventListener("oasian-profile-updated", handleProfileUpdate)
  }, [])

  // Check profile state when user / API profile is ready
  useEffect(() => {
    if (!isLoaded || !isSignedIn || !user) return

    const current = getStoredProfile()
    const mapped = apiProfile ? mapApiProfile(apiProfile) : null
    const resolvedName =
      mapped?.name ||
      current.name ||
      (user.fullName ? user.fullName.trim() : "")

    const updated: ProfileData = {
      ...current,
      ...(mapped || {}),
      name: resolvedName,
      personal: {
        ...current.personal,
        ...(mapped?.personal || {}),
        email:
          mapped?.personal?.email ||
          current.personal.email ||
          user.primaryEmailAddress?.emailAddress ||
          "",
      },
    }

    saveStoredProfile(updated)
    setProfile(updated)

    if (!resolvedName || resolvedName.trim().length === 0 || resolvedName.toLowerCase() === "user") {
      setShowNameModal(true)
    } else if (userId ? isSuccess || apiProfile === undefined : true) {
      evaluateProfileCompletion(updated)
    }
  }, [isLoaded, isSignedIn, user, pathname, apiProfile, isSuccess, userId])

  // Evaluates profile completion and triggers prompt on each visit (skippable)
  const evaluateProfileCompletion = (prof: ProfileData) => {
    // Don't show completion prompt if already on /profile
    if (pathname === "/profile") return

    // Check if skipped for this browsing session
    const hasSkipped = typeof window !== "undefined" && sessionStorage.getItem(SESSION_REMINDER_KEY) === "true"
    if (hasSkipped) return

    const completeness = calculateProfileCompleteness(prof)

    // If profile is not complete (< 80%), prompt the user
    if (!completeness.isComplete) {
      setShowCompletionModal(true)
    }
  }

  // Handle saving complete name
  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = fullNameInput.trim()

    if (!trimmed || trimmed.length < 2) {
      setNameError("Please enter your first and last name.")
      return
    }

    setSavingName(true)
    setNameError(null)

    try {
      const updated: ProfileData = {
        ...profile,
        name: trimmed
      }

      if (userId) {
        await upsertProfile(toApiProfileBody(updated, userId)).unwrap()
      }

      saveStoredProfile(updated)
      setProfile(updated)
      setShowNameModal(false)
      evaluateProfileCompletion(updated)
    } catch (err: any) {
      setNameError(err.message || "Failed to save your name. Please try again.")
    } finally {
      setSavingName(false)
    }
  }

  // Handle skip for this visit
  const handleSkipCompletion = () => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem(SESSION_REMINDER_KEY, "true")
    }
    setShowCompletionModal(false)
  }

  // Handle redirect to profile
  const handleGoToProfile = () => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem(SESSION_REMINDER_KEY, "true")
    }
    setShowCompletionModal(false)
    router.push("/profile")
  }

  const completeness = calculateProfileCompleteness(profile)

  return (
    <>
      {/* 1. NAME PROMPT MODAL (REQUIRED ON SIGN UP IF NAME NOT SET) */}
      {showNameModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-primary mb-4 shadow-sm">
              <User className="h-6 w-6" />
            </div>

            <h2 className="text-xl font-bold tracking-tight text-foreground">
              Welcome to Oasian!
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              Please provide your complete full name so recruiters, companies, and ATS matchers can recognize you.
            </p>

            <form onSubmit={handleSaveName} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-foreground/80 mb-1">
                  Full Name (First & Last Name) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  autoFocus
                  required
                  placeholder="e.g. Ramandeep Singh"
                  value={fullNameInput}
                  onChange={(e) => {
                    setFullNameInput(e.target.value)
                    if (nameError) setNameError(null)
                  }}
                  className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm text-foreground placeholder:text-accent-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                {nameError && (
                  <p className="mt-1.5 text-xs text-rose-600 flex items-center gap-1">
                    <AlertCircle className="h-3.5 w-3.5" />
                    {nameError}
                  </p>
                )}
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <Button
                  type="submit"
                  disabled={savingName || !fullNameInput.trim()}
                  className="w-full bg-primary hover:bg-primary-hover text-white font-semibold text-sm h-10 shadow-sm"
                >
                  {savingName ? "Saving name..." : "Save & Continue"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. SKIPPABLE PROFILE COMPLETION REMINDER (TRIGGERED ON EACH VISIT IF INCOMPLETE) */}
      {showCompletionModal && !showNameModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            {/* Dismiss Button */}
            <button
              onClick={handleSkipCompletion}
              aria-label="Skip for now"
              className="absolute top-4 right-4 rounded-lg p-1.5 text-accent-muted hover:bg-secondary hover:text-muted-foreground transition-colors"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                <AlertCircle className="h-3 w-3 text-amber-600" />
                Profile Incomplete ({completeness.score}%)
              </span>
            </div>

            <h3 className="text-lg font-bold text-foreground">
              {profile.name ? `Hi ${profile.name.split(" ")[0]}, complete your profile` : "Complete your profile"}
            </h3>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
              Profiles with complete education, skills, and experience receive up to <strong>5x more job match opportunities</strong> and higher ATS callback scores.
            </p>

            {/* Progress Bar */}
            <div className="mt-4 space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-foreground/80">Profile Strength</span>
                <span className="text-primary">{completeness.score}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-secondary overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{ width: `${completeness.score}%` }}
                />
              </div>
            </div>

            {/* Missing Sections Highlights */}
            {completeness.missingItems.length > 0 && (
              <div className="mt-4 rounded-xl border border-border bg-secondary p-3 space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
                  Sections to complete:
                </span>
                <div className="space-y-1.5">
                  {completeness.missingItems.slice(0, 3).map((item) => (
                    <div key={item.id} className="flex items-center gap-2 text-xs text-foreground/80">
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0" />
                      <span>{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="mt-6 flex flex-col sm:flex-row items-center gap-2">
              <Button
                onClick={handleGoToProfile}
                className="w-full sm:flex-1 bg-primary hover:bg-primary-hover text-white font-semibold text-xs h-9 gap-1.5 shadow-sm"
              >
                Complete Profile Now
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="outline"
                onClick={handleSkipCompletion}
                className="w-full sm:w-auto text-xs h-9 border-border text-muted-foreground hover:bg-secondary"
              >
                Skip for now
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
