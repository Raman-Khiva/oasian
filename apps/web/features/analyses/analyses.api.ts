import { api } from "@/store/api"
import type { ApiAnalysis } from "@/lib/api-mappers"

export const analysesApi = api.injectEndpoints({
  endpoints: (build) => ({
    listAnalyses: build.query<{ items: ApiAnalysis[] }, void>({
      query: () => ({
        url: "/v1/analyses",
        method: "GET",
      }),
      providesTags: ["Analyses"],
    }),
    analyzeResume: build.mutation<ApiAnalysis, { text: string }>({
      query: (body) => ({
        url: "/v1/analyses",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Analyses"],
    }),
    getAnalysis: build.query<ApiAnalysis, string>({
      query: (analysisId) => ({
        url: `/v1/analyses/${analysisId}`,
        method: "GET",
      }),
      providesTags: ["Analyses"],
    }),
  }),
})

export const {
  useListAnalysesQuery,
  useLazyListAnalysesQuery,
  useAnalyzeResumeMutation,
  useGetAnalysisQuery,
  useLazyGetAnalysisQuery,
} = analysesApi
