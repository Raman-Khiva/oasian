import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

const STORAGE_KEY = "oasian_mongo_user_id"

function readStoredUserId() {
  if (typeof window === "undefined") return null
  return window.localStorage.getItem(STORAGE_KEY)
}

type AuthState = {
  userId: string | null
}

const initialState: AuthState = {
  userId: null,
}

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    hydrateUserId(state) {
      state.userId = readStoredUserId()
    },
    setUserId(state, action: PayloadAction<string | null>) {
      state.userId = action.payload
      if (typeof window === "undefined") return
      if (action.payload) {
        window.localStorage.setItem(STORAGE_KEY, action.payload)
      } else {
        window.localStorage.removeItem(STORAGE_KEY)
      }
    },
  },
})

export const { hydrateUserId, setUserId } = authSlice.actions
export const authReducer = authSlice.reducer
