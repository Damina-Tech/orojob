"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/features/auth/hooks/useAuth"
import { hasAnyRole, type Role } from "@/features/auth/utils/rbac"

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredRoles?: Role[]
  redirectTo?: string
}

export function ProtectedRoute({
  children,
  requiredRoles,
  redirectTo = "/login",
}: ProtectedRouteProps) {
  const { user, isAuthenticated, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (isLoading) return

    // Check if user is authenticated
    if (!isAuthenticated || !user) {
      router.push(redirectTo)
      return
    }

    // Check if user has required roles
    if (requiredRoles && requiredRoles.length > 0) {
      if (!hasAnyRole(user, requiredRoles)) {
        router.push("/")
        return
      }
    }
  }, [isAuthenticated, user, isLoading, requiredRoles, router, redirectTo])

  // Show loading state or nothing while checking auth
  if (isLoading || !isAuthenticated || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="text-lg">Loading...</div>
        </div>
      </div>
    )
  }

  // Check role requirement
  if (requiredRoles && requiredRoles.length > 0 && !hasAnyRole(user, requiredRoles)) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Access Denied</h1>
          <p className="text-muted-foreground">
            You don&apos;t have permission to access this page.
          </p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}

