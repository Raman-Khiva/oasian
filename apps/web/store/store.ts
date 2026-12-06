import { configureStore } from "@reduxjs/toolkit"
import { api } from "./api"
import { authReducer } from "./auth-slice"

import "@/features/auth/auth.api"
import "@/features/profile/profile.api"
import "@/features/analyses/analyses.api"
import "@/features/jobs/jobs.api"
import "@/features/applications/applications.api"
import "@/features/payments/payments.api"

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [api.reducerPath]: api.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(api.middleware),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
