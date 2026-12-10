import { api } from "@/store/api";
export const profileApi = api.injectEndpoints({
    endpoints: (build) => ({
        getProfile: build.query({
            query: () => ({
                url: "/v1/profile",
                method: "GET",
            }),
            providesTags: ["Profile"],
        }),
        upsertProfile: build.mutation({
            query: (body) => ({
                url: "/v1/profile",
                method: "PUT",
                body,
            }),
            invalidatesTags: ["Profile"],
        }),
        patchProfile: build.mutation({
            query: (body) => ({
                url: "/v1/profile",
                method: "PATCH",
                body,
            }),
            invalidatesTags: ["Profile"],
        }),
    }),
});
export const { useGetProfileQuery, useLazyGetProfileQuery, useUpsertProfileMutation, usePatchProfileMutation, } = profileApi;
