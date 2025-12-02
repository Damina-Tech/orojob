"use client"

import { useState, useEffect, useRef, startTransition } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import type {
  CreateUserRequest,
  UpdateUserRequest,
} from "@/features/users/api/usersApi"
import {
  useCreateUserMutation,
  useUpdateUserMutation,
  useGetUserByIdQuery,
} from "@/features/users/api/usersApi"
import { getErrorMessage } from "@/lib/utils/errors"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"

interface UserFormProps {
  userId?: string
  mode: "create" | "edit"
}

const ROLE_OPTIONS = [
  { label: "Admin", value: "ADMIN" },
  { label: "Doctor", value: "DOCTOR" },
  { label: "Nurse", value: "NURSE" },
  { label: "Receptionist", value: "RECEPTIONIST" },
  { label: "Pharmacist", value: "PHARMACIST" },
  { label: "Lab Technician", value: "LAB_TECHNICIAN" },
  { label: "Patient", value: "PATIENT" },
]

const initialFormData = {
  email: "",
  password: "",
  confirmPassword: "",
  role: "PATIENT",
  firstName: "",
  lastName: "",
  phone: "",
  address: "",
}

export function UserForm({ userId, mode }: UserFormProps) {
  const router = useRouter()
  const [formData, setFormData] = useState(initialFormData)
  const [formError, setFormError] = useState<string | null>(null)
  const initializedRef = useRef(false)

  const { data: userData, isLoading: isLoadingUser } = useGetUserByIdQuery(
    userId!,
    {
      skip: mode === "create" || !userId,
    }
  )

  const [createUser, { isLoading: isCreating }] = useCreateUserMutation()
  const [updateUser, { isLoading: isUpdating }] = useUpdateUserMutation()

  const isLoading = isLoadingUser || isCreating || isUpdating

  useEffect(() => {
    if (userData && mode === "edit" && !initializedRef.current) {
      initializedRef.current = true
      startTransition(() => {
        setFormData({
          email: userData.email,
          password: "",
          confirmPassword: "",
        role: userData.role?.toUpperCase() ?? "PATIENT",
          firstName: userData.firstName ?? "",
          lastName: userData.lastName ?? "",
          phone: userData.phone ?? "",
          address: userData.address ?? "",
        })
      })
    }
  }, [userData, mode])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
    setFormError(null)
  }

  const handleRoleChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      role: value,
    }))
    setFormError(null)
  }

  const isValidPhone = (phone: string) =>
    /^\+?[0-9\s\-()]{7,20}$/.test(phone.trim())

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)

    try {
      if (formData.phone && !isValidPhone(formData.phone)) {
        setFormError("Phone must be a valid phone number")
        return
      }

      if (mode === "create") {
        if (!formData.password || formData.password.length < 6) {
          setFormError("Password must be at least 6 characters long")
          return
        }
        if (formData.password !== formData.confirmPassword) {
          setFormError("Passwords do not match")
          return
        }

        const createPayload: CreateUserRequest = {
          email: formData.email,
          password: formData.password,
          role: formData.role,
          firstName: formData.firstName || undefined,
          lastName: formData.lastName || undefined,
          phone: formData.phone || undefined,
          address: formData.address || undefined,
        }

        await createUser(createPayload).unwrap()
        toast.success("User created successfully")
        router.push("/users")
      } else {
        const updatePayload: UpdateUserRequest = {
          role: formData.role,
          firstName: formData.firstName || undefined,
          lastName: formData.lastName || undefined,
          phone: formData.phone || undefined,
          address: formData.address || undefined,
        }

        // Only include password if it's provided
        if (formData.password) {
          if (formData.password.length < 6) {
            setFormError("Password must be at least 6 characters long")
            return
          }
          if (formData.password !== formData.confirmPassword) {
            setFormError("Passwords do not match")
            return
          }
          updatePayload.password = formData.password
          updatePayload.confirmPassword = formData.confirmPassword
        }

        await updateUser({ id: userId!, body: updatePayload }).unwrap()
        toast.success("User updated successfully")
        router.push("/users")
      }
    } catch (error) {
      const message = getErrorMessage(error)
      setFormError(message)
      toast.error(message)
    }
  }

  if (mode === "edit" && isLoadingUser) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-96" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>
            {mode === "create" ? "Create New User" : "Edit User"}
          </CardTitle>
          <CardDescription>
            {mode === "create"
              ? "Fill in the details to create a new user account."
              : "Update user information and permissions."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {formError && (
            <div className="rounded-md bg-destructive/10 px-4 py-2 text-sm text-destructive">
              {formError}
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="user@clinic.local"
                value={formData.email}
                onChange={handleChange}
                required
                disabled={mode === "edit"}
                className={mode === "edit" ? "bg-muted" : ""}
              />
              {mode === "edit" && (
                <p className="text-xs text-muted-foreground">
                  Email cannot be changed
                </p>
              )}
            </div>

            <div className="space-y-1.5">
            <Label htmlFor="role">Role *</Label>
            <Select value={formData.role} onValueChange={handleRoleChange}>
              <SelectTrigger id="role">
                <SelectValue placeholder="Select a role" />
              </SelectTrigger>
              <SelectContent>
                {ROLE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="firstName">First Name</Label>
              <Input
                id="firstName"
                name="firstName"
                placeholder="Jane"
                value={formData.firstName}
                onChange={handleChange}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="lastName">Last Name</Label>
              <Input
                id="lastName"
                name="lastName"
                placeholder="Doe"
                value={formData.lastName}
                onChange={handleChange}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                placeholder="+1 555-0123"
                value={formData.phone}
                onChange={handleChange}
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                name="address"
                placeholder="123 Clinic St"
                value={formData.address}
                onChange={handleChange}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">
                {mode === "create" ? "Password *" : "New Password (optional)"}
              </Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder={mode === "create" ? "Enter password" : "Leave blank to keep current"}
                value={formData.password}
                onChange={handleChange}
                required={mode === "create"}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="confirmPassword">
                {mode === "create"
                  ? "Confirm Password *"
                  : "Confirm New Password"}
              </Label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder={
                  mode === "create" ? "Confirm password" : "Leave blank to keep current"
                }
                value={formData.confirmPassword}
                onChange={handleChange}
                required={mode === "create"}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading
                ? mode === "create"
                  ? "Creating..."
                  : "Updating..."
                : mode === "create"
                  ? "Create User"
                  : "Update User"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  )
}

