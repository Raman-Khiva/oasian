import { api } from "@/store/api"
import type { ApiProfile } from "@/lib/api-mappers"

export const profileApi = api.injectEndpoints({
  endpoints: (build) => ({
    getProfile: build.query<ApiProfile, void>({
      query: () => ({
        url: "/v1/profile",
        method: "GET",
      }),
      providesTags: ["Profile"],
    }),
    upsertProfile: build.mutation<ApiProfile, Record<string, unknown>>({
      query: (body) => ({
        url: "/v1/profile",
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Profile"],
    }),
    patchProfile: build.mutation<ApiProfile, Record<string, unknown>>({
      query: (body) => ({
        url: "/v1/profile",
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Profile"],
    }),
  }),
})

export const {
  useGetProfileQuery,
  useLazyGetProfileQuery,
  useUpsertProfileMutation,
  usePatchProfileMutation,
} = profileApi
