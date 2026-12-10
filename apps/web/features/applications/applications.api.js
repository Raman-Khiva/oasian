import { api } from "@/store/api";
export const applicationsApi = api.injectEndpoints({
    endpoints: (build) => ({
        listApplications: build.query({
            query: (args) => ({
                url: "/v1/applications",
                method: "GET",
                params: args?.status?.length ? { status: args.status } : undefined,
            }),
            providesTags: ["Applications"],
        }),
        createApplication: build.mutation({
            query: (body) => ({
                url: "/v1/applications",
                method: "POST",
                body,
            }),
            invalidatesTags: ["Applications"],
        }),
        updateApplication: build.mutation({
            query: ({ applicationId, ...body }) => ({
                url: `/v1/applications/${applicationId}`,
                method: "PATCH",
                body,
            }),
            invalidatesTags: ["Applications"],
        }),
        deleteApplication: build.mutation({
            query: (applicationId) => ({
                url: `/v1/applications/${applicationId}`,
                method: "DELETE",
                body: {},
            }),
            invalidatesTags: ["Applications"],
        }),
    }),
});
export const { useListApplicationsQuery, useLazyListApplicationsQuery, useCreateApplicationMutation, useUpdateApplicationMutation, useDeleteApplicationMutation, } = applicationsApi;
