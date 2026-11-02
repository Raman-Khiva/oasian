import { api } from "@/store/api"
import type { ApiApplication } from "@/lib/api-mappers"

export const applicationsApi = api.injectEndpoints({
  endpoints: (build) => ({
    listApplications: build.query<
      { items: ApiApplication[]; countsByStatus: Record<string, number> },
      { status?: string[] } | void
    >({
      query: (args) => ({
        url: "/v1/applications",
        method: "GET",
        params: args?.status?.length ? { status: args.status } : undefined,
      }),
      providesTags: ["Applications"],
    }),
    createApplication: build.mutation<
      ApiApplication,
      { jobId: string; status?: string; notes?: string | null }
    >({
      query: (body) => ({
        url: "/v1/applications",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Applications"],
    }),
    updateApplication: build.mutation<
      ApiApplication,
      { applicationId: string; status?: string; notes?: string | null }
    >({
      query: ({ applicationId, ...body }) => ({
        url: `/v1/applications/${applicationId}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Applications"],
    }),
    deleteApplication: build.mutation<void, string>({
      query: (applicationId) => ({
        url: `/v1/applications/${applicationId}`,
        method: "DELETE",
        body: {},
      }),
      invalidatesTags: ["Applications"],
    }),
  }),
})

export const {
  useListApplicationsQuery,
  useLazyListApplicationsQuery,
  useCreateApplicationMutation,
  useUpdateApplicationMutation,
  useDeleteApplicationMutation,
} = applicationsApi
