import { api } from "@/store/api";
export const paymentsApi = api.injectEndpoints({
    endpoints: (build) => ({
        createOrder: build.mutation({
            query: () => ({ url: "/v1/payments/create-order", method: "POST", body: {} }),
        }),
        verifyPayment: build.mutation({
            query: (body) => ({ url: "/v1/payments/verify", method: "POST", body }),
            // Refresh /v1/me so isPremium flips to true right after payment
            invalidatesTags: ["Me"],
        }),
    }),
});
export const { useCreateOrderMutation, useVerifyPaymentMutation } = paymentsApi;
