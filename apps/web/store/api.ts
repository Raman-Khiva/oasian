import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react"

type AuthRoot = { auth: { userId: string | null } }

const rawBaseQuery = fetchBaseQuery({
  baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000",
  prepareHeaders: (headers, { getState }) => {
    const userId = (getState() as AuthRoot).auth.userId
    if (userId) {
      headers.set("x-user-id", userId)
    }
    return headers
  },
})

const baseQueryWithUserId: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const userId = (api.getState() as AuthRoot).auth.userId
  const normalized: FetchArgs =
    typeof args === "string" ? { url: args } : { ...args }

  if (userId) {
    if (
      normalized.body &&
      typeof normalized.body === "object" &&
      !Array.isArray(normalized.body)
    ) {
      normalized.body = { userId, ...(normalized.body as object) }
    } else if (
      normalized.method &&
      !["GET", "HEAD"].includes(normalized.method.toUpperCase()) &&
      normalized.body == null
    ) {
      normalized.body = { userId }
    }
  }

  return rawBaseQuery(normalized, api, extraOptions)
}

export const api = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithUserId,
  tagTypes: ["Me", "Profile", "Analyses", "Jobs", "Recommendations", "Applications"],
  endpoints: () => ({}),
})
