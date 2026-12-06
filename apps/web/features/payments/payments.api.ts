import { api } from "@/store/api"

export const paymentsApi = api.injectEndpoints({
  endpoints: (build) => ({
    createOrder: build.mutation<
      { orderId: string; amount: number; currency: string; keyId: string },
      void
    >({
      query: () => ({ url: "/v1/payments/create-order", method: "POST", body: {} }),
    }),
    verifyPayment: build.mutation<
      { ok: boolean; isPremium: boolean; paymentId: string },
      { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }
    >({
      query: (body) => ({ url: "/v1/payments/verify", method: "POST", body }),
      // Refresh /v1/me so isPremium flips to true right after payment
      invalidatesTags: ["Me"],
    }),
  }),
})

export const { useCreateOrderMutation, useVerifyPaymentMutation } = paymentsApi
