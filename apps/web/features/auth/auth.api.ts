import { api } from "@/store/api"
import type { ApiUser } from "@/lib/api-mappers"

export const authApi = api.injectEndpoints({
  endpoints: (build) => ({
    getMe: build.query<ApiUser, void>({
      query: () => ({
        url: "/v1/me",
        method: "GET",
      }),
      providesTags: ["Me"],
    }),
    syncUser: build.mutation<
      ApiUser,
      { clerkId: string; email: string; name?: string | null; imageUrl?: string | null }
    >({
      query: (body) => ({
        url: "/v1/auth/sync",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Me"],
    }),
  }),
})

export const { useGetMeQuery, useLazyGetMeQuery, useSyncUserMutation } = authApi
