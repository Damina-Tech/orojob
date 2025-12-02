import { apiSlice } from "@/lib/store/api/apiSlice"
import type { ApiSuccess } from "@/lib/api/types"

export interface AccountProfile {
  id: string
  email: string
  firstName?: string | null
  lastName?: string | null
  role: string
  phone?: string | null
  address?: string | null
  avatarUrl?: string | null
  lastLoginAt?: string | null
  createdAt?: string
  updatedAt?: string
}

export interface UpdateProfilePayload {
  firstName?: string
  lastName?: string
  phone?: string
  address?: string
}

export interface UpdatePasswordPayload {
  currentPassword: string
  newPassword: string
  confirmNewPassword: string
}

export interface SimpleMessageResponse {
  message: string
}

export const accountApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getProfile: builder.query<AccountProfile, void>({
      query: () => ({
        url: "/account/me",
        method: "GET",
      }),
      transformResponse: (response: ApiSuccess<AccountProfile>) => response.data,
      providesTags: ["User"],
    }),
    updateProfile: builder.mutation<AccountProfile, UpdateProfilePayload>({
      query: (body) => ({
        url: "/account/profile",
        method: "PATCH",
        body,
      }),
      transformResponse: (response: ApiSuccess<AccountProfile>) => response.data,
      invalidatesTags: ["User"],
    }),
    updatePassword: builder.mutation<SimpleMessageResponse, UpdatePasswordPayload>({
      query: (body) => ({
        url: "/account/password",
        method: "PATCH",
        body,
      }),
      transformResponse: (response: ApiSuccess<{ message?: string }>) => ({
        message: response.data?.message || response.message,
      }),
    }),
    uploadAvatar: builder.mutation<AccountProfile, FormData>({
      query: (formData) => ({
        url: "/account/avatar",
        method: "POST",
        body: formData,
      }),
      transformResponse: (response: ApiSuccess<AccountProfile>) => response.data,
      invalidatesTags: ["User"],
    }),
    deleteAvatar: builder.mutation<AccountProfile, void>({
      query: () => ({
        url: "/account/avatar",
        method: "DELETE",
      }),
      transformResponse: (response: ApiSuccess<AccountProfile>) => response.data,
      invalidatesTags: ["User"],
    }),
  }),
})

export const {
  useGetProfileQuery,
  useUpdateProfileMutation,
  useUpdatePasswordMutation,
  useUploadAvatarMutation,
  useDeleteAvatarMutation,
} = accountApi

