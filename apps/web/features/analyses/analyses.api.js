import { api } from "@/store/api";
export const analysesApi = api.injectEndpoints({
    endpoints: (build) => ({
        listAnalyses: build.query({
            query: () => ({
                url: "/v1/analyses",
                method: "GET",
            }),
            providesTags: ["Analyses"],
        }),
        analyzeResume: build.mutation({
            query: (body) => ({
                url: "/v1/analyses",
                method: "POST",
                body,
            }),
            invalidatesTags: ["Analyses"],
        }),
        getAnalysis: build.query({
            query: (analysisId) => ({
                url: `/v1/analyses/${analysisId}`,
                method: "GET",
            }),
            providesTags: ["Analyses"],
        }),
    }),
});
export const { useListAnalysesQuery, useLazyListAnalysesQuery, useAnalyzeResumeMutation, useGetAnalysisQuery, useLazyGetAnalysisQuery, } = analysesApi;
