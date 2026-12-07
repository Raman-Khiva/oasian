"use client"

import { createContext, useContext, useState, type ReactNode } from "react"
import { useSignIn, useSignUp } from "@clerk/nextjs/legacy"
import { AlertCircle, FileText, X } from "lucide-react"
import { Button } from "@workspace/ui/components/button"

export type AuthMode = "sign-in" | "sign-up"

export const POST_AUTH_REDIRECT_KEY = "oasian_post_auth_redirect"

const AuthModalContext = createContext<{ openAuth: (mode: AuthMode) => void }>({
  openAuth: () => {},
})

export function useAuthModal() {
  return useContext(AuthModalContext)
}

function clerkErrorMessage(err: unknown): string {
  const e = err as {
    errors?: { longMessage?: string; message?: string }[]
    message?: string
  }
  return (
    e?.errors?.[0]?.longMessage ||
    e?.errors?.[0]?.message ||
    e?.message ||
    "Something went wrong. Please try again."
  )
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"
      />
    </svg>
  )
}

function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  )
}

export function AuthForm({ initialMode = "sign-in" }: { initialMode?: AuthMode }) {
  const { signIn, isLoaded: isSignInLoaded } = useSignIn()
  const { signUp, isLoaded: isSignUpLoaded } = useSignUp()
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState<string | null>(null)

  const handleProvider = async (provider: "google" | "github") => {
    setError(null)
    setLoading(provider)
    const origin = window.location.origin
    const callbackUrl = `${origin}/sso-callback`
    const strategy = provider === "google" ? "oauth_google" : "oauth_github"

    // Remember where to land after auth (redirect_url param on auth pages,
    // otherwise the page the user was on when they opened the modal)
    const intended = new URLSearchParams(window.location.search).get("redirect_url")
    const target =
      intended && intended.startsWith("/") && !intended.startsWith("//")
        ? intended
        : window.location.pathname
    try {
      sessionStorage.setItem(POST_AUTH_REDIRECT_KEY, target)
    } catch {
      /* storage unavailable — callback page defaults to "/" */
    }

    try {
      if (initialMode === "sign-up") {
        if (!isSignUpLoaded || !signUp) return
        await signUp.authenticateWithRedirect({
          strategy,
          redirectUrl: callbackUrl,
          redirectUrlComplete: target,
        })
      } else {
        if (!isSignInLoaded || !signIn) return
        await signIn.authenticateWithRedirect({
          strategy,
          redirectUrl: callbackUrl,
          redirectUrlComplete: target,
        })
      }
    } catch (err) {
      setError(clerkErrorMessage(err))
      setLoading(null)
    }
    // On success the browser leaves for the provider and returns via /sso-callback
  }

  return (
    <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-xl">
      <div className="mb-6 flex items-center gap-2.5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
          <FileText className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xl font-black tracking-tight">oasian</p>
          <p className="text-xs text-muted-foreground">
            {initialMode === "sign-in"
              ? "Welcome back to your career journey"
              : "Create your account to get started"}
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-3">
        <Button
          type="button"
          variant="outline"
          disabled={loading !== null}
          onClick={() => handleProvider("google")}
          className="h-11 w-full gap-2.5 bg-white font-semibold text-foreground shadow-xs hover:bg-secondary"
        >
          <GoogleIcon />
          {loading === "google" ? "Redirecting…" : "Continue with Google"}
        </Button>
        <Button
          type="button"
          disabled={loading !== null}
          onClick={() => handleProvider("github")}
          className="h-11 w-full gap-2.5 bg-black font-semibold text-white shadow-xs hover:bg-black/85"
        >
          <GithubIcon />
          {loading === "github" ? "Redirecting…" : "Continue with GitHub"}
        </Button>
      </div>

      <p className="mt-5 text-center text-xs leading-relaxed text-muted-foreground">
        You’ll be redirected to Google or GitHub to sign in securely. New here? Continuing creates your account
        automatically.
      </p>
    </div>
  )
}

export function AuthModalProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<AuthMode | null>(null)

  return (
    <AuthModalContext.Provider value={{ openAuth: setMode }}>
      {children}
      {mode && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMode(null)
          }}
        >
          <div className="relative w-full max-w-md animate-in zoom-in-95 duration-200">
            <button
              type="button"
              onClick={() => setMode(null)}
              aria-label="Close"
              className="absolute top-3 right-3 z-10 rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
            <AuthForm key={mode} initialMode={mode} />
          </div>
        </div>
      )}
    </AuthModalContext.Provider>
  )
}
