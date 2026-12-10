import { createApi, fetchBaseQuery, } from "@reduxjs/toolkit/query/react";
const rawBaseQuery = fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
    prepareHeaders: (headers, { getState }) => {
        const userId = getState().auth.userId;
        if (userId) {
            headers.set("x-user-id", userId);
        }
        return headers;
    },
});
const baseQueryWithUserId = async (args, api, extraOptions) => {
    const userId = api.getState().auth.userId;
    const normalized = typeof args === "string" ? { url: args } : { ...args };
    if (userId) {
        if (normalized.body &&
            typeof normalized.body === "object" &&
            !Array.isArray(normalized.body)) {
            normalized.body = { userId, ...normalized.body };
        }
        else if (normalized.method &&
            !["GET", "HEAD"].includes(normalized.method.toUpperCase()) &&
            normalized.body == null) {
            normalized.body = { userId };
        }
    }
    return rawBaseQuery(normalized, api, extraOptions);
};
export const api = createApi({
    reducerPath: "api",
    baseQuery: baseQueryWithUserId,
    tagTypes: ["Me", "Profile", "Analyses", "Jobs", "Recommendations", "Applications"],
    endpoints: () => ({}),
});
