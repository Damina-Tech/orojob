import { apiSlice } from "@/lib/store/api/apiSlice"
import { isApiSuccess } from "@/lib/api/types"
import type { StoredUser } from "../lib/tokenStorage"

export interface LoginRequest {
  email: string
  password: string
}

export interface SignupRequest {
  email: string
  password: string
  phone?: string
  address?: string
}

export interface AuthResponse {
  tokens: {
    accessToken: string
    refreshToken: string
  }
  user?: StoredUser
}

export interface RefreshTokenRequest {
  refreshToken: string
}

export const authApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<AuthResponse, LoginRequest>({
      query: (body) => ({
        url: "/auth/login",
        method: "POST",
        body,
      }),
      transformResponse: (response: unknown): AuthResponse => {
        // The API always returns wrapped format: { success: true, data: {...} }
        if (isApiSuccess<AuthResponse>(response)) {
          if (!response.data || typeof response.data !== "object") {
            throw new Error("Invalid response: data field is missing or invalid")
          }
          if (!("tokens" in response.data)) {
            throw new Error("Invalid response: tokens field is missing")
          }
          return response.data
        }
        
        // Fallback: handle direct response format (shouldn't happen with standard API)
        if (
          response &&
          typeof response === "object" &&
          "tokens" in response &&
          !("success" in response)
        ) {
          return response as AuthResponse
        }
        
        throw new Error(`Invalid response format from login endpoint. Expected ApiSuccess<AuthResponse>, got: ${JSON.stringify(response)}`)
      },
      invalidatesTags: ["Auth"],
    }),
    signup: builder.mutation<AuthResponse, SignupRequest>({
      query: (body) => ({
        url: "/auth/signup",
        method: "POST",
        body,
      }),
      transformResponse: (response: unknown): AuthResponse => {
        // The API always returns wrapped format: { success: true, data: {...} }
        if (isApiSuccess<AuthResponse>(response)) {
          if (!response.data || typeof response.data !== "object") {
            throw new Error("Invalid response: data field is missing or invalid")
          }
          if (!("tokens" in response.data)) {
            throw new Error("Invalid response: tokens field is missing")
          }
          return response.data
        }
        
        // Fallback: handle direct response format (shouldn't happen with standard API)
        if (
          response &&
          typeof response === "object" &&
          "tokens" in response &&
          !("success" in response)
        ) {
          return response as AuthResponse
        }
        
        throw new Error(`Invalid response format from signup endpoint. Expected ApiSuccess<AuthResponse>, got: ${JSON.stringify(response)}`)
      },
      invalidatesTags: ["Auth"],
    }),
    logout: builder.mutation<void, void>({
      query: () => ({
        url: "/auth/logout",
        method: "POST",
      }),
      invalidatesTags: ["Auth"],
    }),
    refreshToken: builder.mutation<AuthResponse, RefreshTokenRequest>({
      query: ({ refreshToken }) => ({
        url: "/auth/refresh",
        method: "POST",
        headers: {
          Authorization: `Bearer ${refreshToken}`,
        },
      }),
      transformResponse: (response: unknown): AuthResponse => {
        // The API always returns wrapped format: { success: true, data: {...} }
        if (isApiSuccess<AuthResponse>(response)) {
          if (!response.data || typeof response.data !== "object") {
            throw new Error("Invalid response: data field is missing or invalid")
          }
          if (!("tokens" in response.data)) {
            throw new Error("Invalid response: tokens field is missing")
          }
          return response.data
        }
        
        // Fallback: handle direct response format (shouldn't happen with standard API)
        if (
          response &&
          typeof response === "object" &&
          "tokens" in response &&
          !("success" in response)
        ) {
          return response as AuthResponse
        }
        
        throw new Error(`Invalid response format from refresh token endpoint. Expected ApiSuccess<AuthResponse>, got: ${JSON.stringify(response)}`)
      },
    }),
  }),
})

export const {
  useLoginMutation,
  useSignupMutation,
  useLogoutMutation,
  useRefreshTokenMutation,
} = authApi

