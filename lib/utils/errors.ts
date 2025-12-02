import type { SerializedError } from "@reduxjs/toolkit"
import type { FetchBaseQueryError } from "@reduxjs/toolkit/query"

import { isApiError } from "@/lib/api/types"

const isFetchError = (error: unknown): error is FetchBaseQueryError => {
  return (
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    "data" in error
  )
}

const pickFieldError = (errors: Record<string, unknown> | undefined) => {
  if (!errors) return undefined
  const [, message] = Object.entries(errors)[0] ?? []
  if (typeof message === "string") {
    return message
  }
  return undefined
}

export const getErrorMessage = (error: unknown) => {
  // Handle RTK Query FetchBaseQueryError
  if (isFetchError(error)) {
    const data = error.data
    
    // Debug: log what we received
    if (process.env.NODE_ENV === "development") {
      console.log("[getErrorMessage] Error data:", data, "Type:", typeof data)
    }
    
    // Handle string error
    if (typeof data === "string") {
      return data
    }
    
    // Handle standard ApiError format: { success: false, message: "...", errors: {...} }
    if (isApiError(data)) {
      return pickFieldError(data.errors) || data.message
    }
    
    // Handle alternative error format: { message: "...", error: "...", statusCode: 401 }
    if (
      data &&
      typeof data === "object" &&
      "message" in data
    ) {
      const message = (data as { message: unknown }).message
      if (typeof message === "string") {
        return message
      }
    }
    
    // Handle error field in error object (e.g., { error: "Unauthorized" })
    if (
      data &&
      typeof data === "object" &&
      "error" in data
    ) {
      const errorField = (data as { error: unknown }).error
      if (typeof errorField === "string") {
        return errorField
      }
    }
  }

  // Handle SerializedError from RTK Query
  const serialized = error as SerializedError | undefined
  if (serialized?.message) {
    return serialized.message
  }

  // Handle standard Error objects
  if (error instanceof Error) {
    return error.message
  }

  // Last resort fallback
  return "Something went wrong. Please try again."
}

