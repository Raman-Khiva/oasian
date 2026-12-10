import { api } from "@/store/api";
export const jobsApi = api.injectEndpoints({
    endpoints: (build) => ({
        listJobs: build.query({
            query: (params) => ({
                url: "/v1/jobs",
                params: params || undefined
            }),
            providesTags: ["Jobs"],
        }),
        getJob: build.query({
            query: (jobId) => `/v1/jobs/${jobId}`,
            providesTags: ["Jobs"],
        }),
        getRecommendations: build.query({
            query: () => ({
                url: "/v1/recommendations",
                method: "GET",
            }),
            providesTags: ["Recommendations"],
        }),
    }),
});
export const { useListJobsQuery, useLazyListJobsQuery, useGetJobQuery, useLazyGetJobQuery, useGetRecommendationsQuery, useLazyGetRecommendationsQuery, } = jobsApi;
