"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { AuthRedirect } from "@/components/auth/AuthRedirect"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/features/auth/hooks/useAuth"
import { getErrorMessage } from "@/lib/utils/errors"

export default function LoginPage() {
  const { login, isLoading } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)

    try {
      await login(email, password)
    } catch (err) {
      // Debug: Log the error structure
      if (typeof err === "object" && err !== null) {
        console.error("Login error structure:", {
          hasStatus: "status" in err,
          hasData: "data" in err,
          status: "status" in err ? (err as { status: unknown }).status : undefined,
          data: "data" in err ? (err as { data: unknown }).data : undefined,
        })
        
        // Try to extract message directly from error data
        if ("data" in err && err.data && typeof err.data === "object") {
          const errorData = err.data as { message?: unknown; error?: unknown; [key: string]: unknown }
          console.error("Error data fields:", Object.keys(errorData))
          console.error("Error data.message:", errorData.message)
          console.error("Error data.error:", errorData.error)
        }
      }
      
      // Get the error message using our utility
      const errorMessage = getErrorMessage(err)
      console.error("Extracted error message:", errorMessage)
      
      // Handle specific status codes with custom messages
      if (typeof err === "object" && err !== null && "status" in err) {
        const status = (err as { status: number | string }).status
        const statusNumber = typeof status === "number" ? status : parseInt(String(status), 10)
        
        if (statusNumber === 423) {
          setError("Account locked. Please try again later.")
          return
        } else if (statusNumber === 429) {
          setError("Too many login attempts. Please try again later.")
          return
        }
      }
      
      // Use the extracted error message
      setError(errorMessage || "Login failed. Please check your credentials and try again.")
    }
  }

  return (
    <AuthRedirect>
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Login</CardTitle>
          <CardDescription>
            Enter your credentials to access your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
                {error}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Signing in..." : "Sign In"}
            </Button>
          </form>
          <div className="mt-4 text-center text-sm">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="text-primary underline-offset-4 hover:underline">
              Sign up
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
    </AuthRedirect>
  )
}
