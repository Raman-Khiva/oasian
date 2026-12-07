"use client"

import { useState } from "react"
import { useUser } from "@clerk/nextjs"
import { useAuthModal } from "@/components/auth-modal"
import { Button } from "@workspace/ui/components/button"
import { useAppSelector } from "@/store/hooks"
import { useGetMeQuery } from "@/features/auth/auth.api"
import { Crown } from "lucide-react"
import {
  useCreateOrderMutation,
  useVerifyPaymentMutation,
} from "@/features/payments/payments.api"

type RazorpayResponse = {
  razorpay_order_id: string
  razorpay_payment_id: string
  razorpay_signature: string
}
type RazorpayInstance = {
  open: () => void
  on: (event: string, handler: () => void) => void
}
type RazorpayCtor = new (options: Record<string, unknown>) => RazorpayInstance

declare global {
  interface Window {
    Razorpay?: RazorpayCtor
  }
}

function describePaymentError(err: unknown): string {
  const e = err as { status?: unknown; data?: { message?: unknown } | string; error?: unknown }
  if (e?.status) {
    const msg = typeof e.data === "object" && typeof e.data?.message === "string" ? `: ${e.data.message}` : ""
    return `HTTP ${String(e.status)}${msg}`
  }
  if (typeof e?.error === "string") return e.error
  if (err instanceof Error) return err.message
  return "Unknown error"
}

function loadRazorpay(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true)
    const script = document.createElement("script")
    script.src = "https://checkout.razorpay.com/v1/checkout.js"
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export function PayButton({
  className,
  onSuccess,
  compact = false,
}: {
  className?: string
  onSuccess?: () => void
  /** Short navbar-style label: "Premium" instead of "Buy Premium — ₹99" */
  compact?: boolean
}) {
  const userId = useAppSelector((s) => s.auth.userId)
  const { isSignedIn } = useUser()
  const { openAuth } = useAuthModal()
  const { data: meData } = useGetMeQuery(undefined, { skip: !userId })
  const isPremiumUser = Boolean(meData?.isPremium)
  const [createOrder] = useCreateOrderMutation()
  const [verifyPayment] = useVerifyPaymentMutation()
  const [status, setStatus] = useState<"idle" | "paying" | "done" | "error">("idle")
  const [errorDetail, setErrorDetail] = useState<string | null>(null)

  const buttonClass =
    className ?? "h-12 bg-primary px-8 font-bold text-white shadow-lg hover:bg-primary-hover"

  // Payment needs a signed-in user (order is tied to their account).
  // Gate on Clerk's sign-in state — the Redux Mongo userId can lag/fail to
  // sync, which previously sent signed-in users into the sign-up modal.
  if (!isSignedIn && !userId) {
    return (
      <Button size="lg" onClick={() => openAuth("sign-up")} className={buttonClass}>
        {compact ? (
          <>
            <Crown className="h-4 w-4" />
            Premium
          </>
        ) : (
          "Buy Premium — ₹99"
        )}
      </Button>
    )
  }

  // Signed in via Clerk but Mongo sync hasn't landed yet — the order APIs
  // need the Mongo userId, so wait rather than firing a doomed request.
  if (!userId) {
    return (
      <Button size="lg" disabled className={buttonClass}>
        {compact ? "Premium" : "Preparing your account…"}
      </Button>
    )
  }

  const completePayment = async (resp: RazorpayResponse) => {
    try {
      await verifyPayment({
        razorpay_order_id: resp.razorpay_order_id,
        razorpay_payment_id: resp.razorpay_payment_id,
        razorpay_signature: resp.razorpay_signature,
      }).unwrap()
      setStatus("done")
      setErrorDetail(null)
      onSuccess?.()
    } catch (err) {
      console.error("[PayButton] Payment verification failed:", describePaymentError(err))
      setErrorDetail(describePaymentError(err))
      setStatus("error")
    }
  }

  const handlePay = async () => {
    setStatus("paying")
    setErrorDetail(null)
    try {
      const order = await createOrder().unwrap()

      // Open Razorpay Checkout with the server-created ₹99 order
      if (!(await loadRazorpay()) || !window.Razorpay) throw new Error("checkout unavailable")
      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        order_id: order.orderId,
        name: "Oasian",
        description: "Premium — ₹99",
        theme: { color: "#7A1F2B" },
        modal: { ondismiss: () => setStatus("idle") },
        handler: completePayment,
      })
      rzp.on("payment.failed", () => setStatus("error"))
      rzp.open()
    } catch (err) {
      console.error("[PayButton] Could not start payment (is the API running?):", describePaymentError(err))
      setErrorDetail(describePaymentError(err))
      setStatus("error")
    }
  }

  return (
    <Button
      type="button"
      size="lg"
      onClick={handlePay}
      disabled={status === "paying" || status === "done" || isPremiumUser}
      title={status === "error" && errorDetail ? errorDetail : undefined}
      className={buttonClass}
    >
      {status === "paying" ? (
        "Processing…"
      ) : isPremiumUser || status === "done" ? (
        compact ? (
          <>
            <Crown className="h-4 w-4" />
            Premium ✓
          </>
        ) : (
          "Premium Active ✓"
        )
      ) : status === "error" ? (
        compact ? (
          "Retry ₹99"
        ) : (
          "Payment failed — retry ₹99"
        )
      ) : compact ? (
        <>
          <Crown className="h-4 w-4" />
          Premium
        </>
      ) : (
        "Buy Premium — ₹99"
      )}
    </Button>
  )
}
