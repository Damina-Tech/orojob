import type {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react"
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react"
import type { FetchBaseQueryMeta } from "@reduxjs/toolkit/query"

import {
  clearSession,
  getAccessToken,
  getRefreshToken,
  setSession,
  type StoredUser,
} from "@/features/auth/lib/tokenStorage"
import { type ApiResponse, isApiError, isApiSuccess } from "@/lib/api/types"

type AuthPayload = {
  tokens: {
    accessToken: string
    refreshToken: string
  }
  user?: StoredUser
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl: process.env.NEXT_PUBLIC_API_URL || "/api",
  prepareHeaders: (headers) => {
    const token = getAccessToken()
    if (token) {
      headers.set("authorization", `Bearer ${token}`)
    }
    return headers
  },
})

const normalizeResult = (
  result:
    | {
        error?: FetchBaseQueryError
        data?: unknown
        meta?: FetchBaseQueryMeta
      }
    | FetchBaseQueryError
) => {
  // Handle success responses with ApiResponse format
  if (
    typeof result === "object" &&
    result !== null &&
    "data" in result &&
    result.data &&
    typeof result.data === "object" &&
    "success" in result.data
  ) {
    const payload = result.data as ApiResponse<unknown>
    if (isApiError(payload)) {
      let status: FetchBaseQueryError["status"] = 400
      if (
        typeof result === "object" &&
        result !== null &&
        "error" in result &&
        result.error &&
        typeof result.error === "object" &&
        "status" in result.error
      ) {
        status =
          typeof result.error.status === "number" ||
          typeof result.error.status === "string"
            ? result.error.status
            : status
      }
      return {
        error: {
          status,
          data: payload,
        } as FetchBaseQueryError,
      }
    }
  }

  // Handle error responses that don't have the standard ApiError format
  // e.g., { message: "...", error: "...", statusCode: 401 }
  if (
    typeof result === "object" &&
    result !== null &&
    "error" in result &&
    result.error &&
    typeof result.error === "object" &&
    "data" in result.error
  ) {
    const errorData = (result.error as FetchBaseQueryError).data
    // If error data exists but doesn't have our standard format, ensure it's passed through
    if (errorData && typeof errorData === "object" && !("success" in errorData)) {
      // Keep the error as-is, getErrorMessage will handle it
      return result
    }
  }

  return result
}

const executeBaseQuery = async (
  args: string | FetchArgs,
  api: Parameters<typeof rawBaseQuery>[1],
  extraOptions: Parameters<typeof rawBaseQuery>[2]
) => {
  const result = await rawBaseQuery(args, api, extraOptions)
  const normalized = normalizeResult(result)
  return normalized as Awaited<ReturnType<typeof rawBaseQuery>>
}

const isAuthPayload = (data: unknown): data is AuthPayload => {
  if (!data || typeof data !== "object") return false
  const tokens = (data as AuthPayload).tokens
  return (
    !!tokens &&
    typeof tokens.accessToken === "string" &&
    typeof tokens.refreshToken === "string"
  )
}

const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await executeBaseQuery(args, api, extraOptions)

  if (
    result.error &&
    result.error.status === 401 &&
    (typeof args === "string" ? args : args.url) !== "/auth/refresh"
  ) {
    const refreshToken = getRefreshToken()
    if (refreshToken) {
      const refreshResult = await executeBaseQuery(
        {
          url: "/auth/refresh",
          method: "POST",
          headers: {
            authorization: `Bearer ${refreshToken}`,
          },
        },
        api,
        extraOptions
      )

      if (
        refreshResult.data &&
        isApiSuccess(refreshResult.data) &&
        isAuthPayload(refreshResult.data.data)
      ) {
        setSession(refreshResult.data.data.tokens, refreshResult.data.data.user)
        result = await executeBaseQuery(args, api, extraOptions)
      } else {
        clearSession()
      }
    } else {
      clearSession()
    }
  }

  return result
}

export const apiSlice = createApi({
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    "User",
    "Auth",
  ],
  endpoints: () => ({}),
})

