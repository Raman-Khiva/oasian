import { api } from "@/store/api"
import type { ApiJob } from "@/lib/api-mappers"

type ListJobsArgs = {
  q?: string
  location?: string
  category?: string
  workplaceType?: string[]
  jobType?: string[]
  page?: number
  pageSize?: number
}

export const jobsApi = api.injectEndpoints({
  endpoints: (build) => ({
    listJobs: build.query<
      { items: ApiJob[]; total: number; page: number; pageSize: number },
      ListJobsArgs | void

    >({
      query: (params) => ({
        url: "/v1/jobs",
        params: params || undefined
      }),

      providesTags: ["Jobs"],
    }),
    getJob: build.query<ApiJob, string>({
      query: (jobId) => `/v1/jobs/${jobId}`,
      providesTags: ["Jobs"],
    }),
    getRecommendations: build.query<{ items: Array<ApiJob & { matchScore: number }> }, void>({
      query: () => ({
        url: "/v1/recommendations",
        method: "GET",
      }),
      providesTags: ["Recommendations"],
    }),
  }),
})

export const {
  useListJobsQuery,
  useLazyListJobsQuery,
  useGetJobQuery,
  useLazyGetJobQuery,
  useGetRecommendationsQuery,
  useLazyGetRecommendationsQuery,
} = jobsApi
