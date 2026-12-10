import { api } from "@/store/api";
export const authApi = api.injectEndpoints({
    endpoints: (build) => ({
        getMe: build.query({
            query: () => ({
                url: "/v1/me",
                method: "GET",
            }),
            providesTags: ["Me"],
        }),
        syncUser: build.mutation({
            query: (body) => ({
                url: "/v1/auth/sync",
                method: "POST",
                body,
            }),
            invalidatesTags: ["Me"],
        }),
    }),
});
export const { useGetMeQuery, useLazyGetMeQuery, useSyncUserMutation } = authApi;
