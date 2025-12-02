import { apiSlice } from "@/lib/store/api/apiSlice"
import type { ApiSuccess } from "@/lib/api/types"

export interface UserRecord {
  id: string
  email: string
  firstName?: string | null
  lastName?: string | null
  role: string
  isActive?: boolean
  isLocked?: boolean
  createdAt?: string
  updatedAt?: string
  phone?: string | null
  address?: string | null
  lastLoginAt?: string | null
}

export interface CreateUserRequest {
  email: string
  password: string
  role?: string
  firstName?: string
  lastName?: string
  phone?: string
  address?: string
}

export interface UpdateUserRequest {
  role?: string
  firstName?: string
  lastName?: string
  phone?: string
  address?: string
  password?: string
  confirmPassword?: string
  isActive?: boolean
}

export const usersApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getUsers: builder.query<UserRecord[], void>({
      query: () => ({
        url: "/users",
        method: "GET",
      }),
      transformResponse: (response: ApiSuccess<UserRecord[]>) =>
        response.data ?? [],
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: "User" as const, id })),
              { type: "User", id: "LIST" },
            ]
          : [{ type: "User", id: "LIST" }],
    }),
    getUserById: builder.query<UserRecord, string>({
      query: (id) => `/users/${id}`,
      transformResponse: (response: ApiSuccess<UserRecord>) => response.data,
      providesTags: (result, error, id) => [{ type: "User", id }],
    }),
    createUser: builder.mutation<UserRecord, CreateUserRequest>({
      query: (body) => ({
        url: "/users",
        method: "POST",
        body,
      }),
      transformResponse: (response: ApiSuccess<UserRecord>) => response.data,
      invalidatesTags: [{ type: "User", id: "LIST" }],
    }),
    updateUser: builder.mutation<
      UserRecord,
      { id: string; body: UpdateUserRequest }
    >({
      query: ({ id, body }) => ({
        url: `/users/${id}`,
        method: "PATCH",
        body,
      }),
      transformResponse: (response: ApiSuccess<UserRecord>) => response.data,
      invalidatesTags: (result, error, { id }) => [
        { type: "User", id },
        { type: "User", id: "LIST" },
      ],
    }),
    deleteUser: builder.mutation<void, string>({
      query: (id) => ({
        url: `/users/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, id) => [
        { type: "User", id },
        { type: "User", id: "LIST" },
      ],
    }),
  }),
})

export const {
  useGetUsersQuery,
  useGetUserByIdQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
} = usersApi

