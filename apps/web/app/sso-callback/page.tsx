"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useClerk } from "@clerk/nextjs"
import { Loader2 } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { POST_AUTH_REDIRECT_KEY } from "@/components/auth-modal"

function readIntendedPath(): string {
  try {
    const stored = sessionStorage.getItem(POST_AUTH_REDIRECT_KEY)
    sessionStorage.removeItem(POST_AUTH_REDIRECT_KEY)
    return stored && stored.startsWith("/") && !stored.startsWith("//") ? stored : "/"
  } catch {
    return "/"
  }
}

export default function SsoCallbackPage() {
  const clerk = useClerk()
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const handledRef = useRef(false)

  useEffect(() => {
    if (handledRef.current) return
    handledRef.current = true
    const intended = readIntendedPath()

    clerk
      .handleRedirectCallback(
        {
          signInUrl: "/sign-in",
          signUpUrl: "/sign-up",
          signInFallbackRedirectUrl: intended,
          signUpFallbackRedirectUrl: intended,
          signInForceRedirectUrl: intended,
          signUpForceRedirectUrl: intended,
        },
        (to) => {
          if (to.startsWith("http")) {
            window.location.href = to
          } else {
            router.push(to)
          }
          return Promise.resolve()
        },
      )
      .catch((err: unknown) => {
        const e = err as { errors?: { longMessage?: string; message?: string }[]; message?: string }
        setError(
          e?.errors?.[0]?.longMessage ||
            e?.errors?.[0]?.message ||
            e?.message ||
            "Sign-in couldn't be completed. Please try again.",
        )
      })
  }, [clerk, router])

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      {error ? (
        <>
          <p className="mb-2 text-lg font-bold">Sign-in failed</p>
          <p className="mb-6 max-w-sm text-center text-sm text-muted-foreground">{error}</p>
          <Link href="/sign-in">
            <Button>Back to Sign In</Button>
          </Link>
        </>
      ) : (
        <>
          <Loader2 className="mb-4 h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Finishing sign-in…</p>
        </>
      )}
    </div>
  )
}
