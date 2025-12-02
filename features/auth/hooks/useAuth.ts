"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { useLoginMutation, useLogoutMutation, useSignupMutation } from "../api/authApi"
import {
  getUser,
  getAccessToken,
  clearSession,
  setSession,
  type StoredUser,
} from "../lib/tokenStorage"

export function useAuth() {
  const router = useRouter()
  const [user, setUser] = useState<StoredUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loginMutation, { isLoading: isLoggingIn }] = useLoginMutation()
  const [signupMutation, { isLoading: isSigningUp }] = useSignupMutation()
  const [logoutMutation] = useLogoutMutation()

  // Load user from storage on mount
  useEffect(() => {
    const storedUser = getUser()
    const token = getAccessToken()
    if (storedUser && token) {
      setUser(storedUser)
    }
    setIsLoading(false)
  }, [])

  const login = useCallback(
    async (email: string, password: string) => {
      try {
        const result = await loginMutation({ email, password }).unwrap()
        console.log("Login result:", result)
        
        if (!result) {
          throw new Error("No response received from login endpoint")
        }
        
        if (!result.tokens || !result.tokens.accessToken || !result.tokens.refreshToken) {
          console.error("Invalid tokens in response:", result)
          throw new Error("Invalid response from login endpoint: missing or invalid tokens")
        }
        
        setSession(result.tokens, result.user)
        setUser(result.user || null)
        router.push("/dashboard")
        return result
      } catch (error: unknown) {
        // RTK Query throws FetchBaseQueryError on API errors
        // Format: { status: number, data: <response body> }
        if (
          typeof error === "object" &&
          error !== null &&
          "status" in error &&
          "data" in error
        ) {
          const fetchError = error as { status: number | string; data: unknown; [key: string]: unknown }
          const status = typeof fetchError.status === "number" ? fetchError.status : parseInt(String(fetchError.status))
          
          // Extract error data for logging
          const errorData = fetchError.data
          
          console.error("Login failed - HTTP Status:", status)
          console.error("Login failed - Error Data:", errorData)
          
          // Try to extract message from error data
          if (errorData && typeof errorData === "object") {
            const dataObj = errorData as Record<string, unknown>
            console.error("Login failed - Error Data Keys:", Object.keys(dataObj))
            console.error("Login failed - Error Data.message:", dataObj.message)
            console.error("Login failed - Error Data.error:", dataObj.error)
            console.error("Login failed - Error Data.statusCode:", dataObj.statusCode)
            
            // Try JSON.stringify for full visibility
            try {
              console.error("Login failed - Error Data (JSON):", JSON.stringify(dataObj, null, 2))
            } catch (e) {
              console.error("Could not stringify error data:", e)
            }
          } else if (typeof errorData === "string") {
            console.error("Login failed - Error Data (string):", errorData)
          }
        } else {
          console.error("Login error (unexpected format):", error)
          if (error instanceof Error) {
            console.error("Error message:", error.message)
            console.error("Error stack:", error.stack)
          } else {
            try {
              console.error("Error (stringified):", JSON.stringify(error, null, 2))
            } catch (e) {
              console.error("Could not stringify error:", e)
            }
          }
        }
        
        throw error
      }
    },
    [loginMutation, router]
  )

  const signup = useCallback(
    async (
      email: string,
      password: string,
      phone?: string,
      address?: string
    ) => {
      try {
        const result = await signupMutation({
          email,
          password,
          phone,
          address,
        }).unwrap()
        if (!result || !result.tokens) {
          throw new Error("Invalid response from signup endpoint: missing tokens")
        }
        setSession(result.tokens, result.user)
        setUser(result.user || null)
        router.push("/dashboard")
        return result
      } catch (error: unknown) {
        console.error("Signup error:", error)
        throw error
      }
    },
    [signupMutation, router]
  )

  const logout = useCallback(async () => {
    try {
      await logoutMutation().unwrap()
    } catch (error) {
      console.error("Logout error:", error)
    } finally {
      clearSession()
      setUser(null)
      router.push("/login")
    }
  }, [logoutMutation, router])

  const isAuthenticated = !!user && !!getAccessToken()

  return {
    user,
    isAuthenticated,
    isLoading: isLoading || isLoggingIn || isSigningUp,
    login,
    signup,
    logout,
  }
}

