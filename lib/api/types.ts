export interface PaginatedMeta {
  totalItems: number
  itemCount: number
  itemsPerPage: number
  totalPages: number
  currentPage: number
  sortBy?: string
  filters?: Record<string, unknown>
  search?: string
}

export interface ApiSuccess<T> {
  success: true
  message: string
  data: T
  meta?: PaginatedMeta
}

export interface ApiError {
  success: false
  message: string
  errors: Record<string, string>
  path?: string
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError

export const isApiSuccess = <T = unknown>(
  response: unknown
): response is ApiSuccess<T> => {
  return (
    !!response &&
    typeof response === "object" &&
    "success" in response &&
    (response as ApiResponse<T>).success === true
  )
}

export const isApiError = (response: unknown): response is ApiError => {
  return (
    !!response &&
    typeof response === "object" &&
    "success" in response &&
    (response as ApiResponse<unknown>).success === false
  )
}

