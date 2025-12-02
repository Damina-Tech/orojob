"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"
import { IconDotsVertical } from "@tabler/icons-react"
import { ColumnDef } from "@tanstack/react-table"
import { toast } from "sonner"

import type { UserRecord } from "@/features/users/api/usersApi"
import { useUpdateUserMutation } from "@/features/users/api/usersApi"
import { useIsMobile } from "@/hooks/use-mobile"
import { getErrorMessage } from "@/lib/utils/errors"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { Separator } from "@/components/ui/separator"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { DataTable } from "@/components/data-table"
import { SearchInput } from "@/components/search-input"
import { IconRefresh } from "@tabler/icons-react"
import { ConfirmDialog } from "@/components/confirm-dialog"

function UserActionsCell({ user }: { user: UserRecord }) {
  const router = useRouter()
  const t = useTranslations("common")
  const [updateUser] = useUpdateUserMutation()

  const [deactivateDialogOpen, setDeactivateDialogOpen] = React.useState(false)
  const [activateDialogOpen, setActivateDialogOpen] = React.useState(false)

  const handleDeactivate = async () => {
    try {
      await updateUser({
        id: user.id,
        body: { isActive: false },
      }).unwrap()
      toast.success("User deactivated successfully")
      setDeactivateDialogOpen(false)
    } catch (error) {
      const message = getErrorMessage(error)
      toast.error(message)
    }
  }

  const handleActivate = async () => {
    try {
      await updateUser({
        id: user.id,
        body: { isActive: true },
      }).unwrap()
      toast.success("User activated successfully")
      setActivateDialogOpen(false)
    } catch (error) {
      const message = getErrorMessage(error)
      toast.error(message)
    }
  }

  const isActive = user.isActive !== false // Default to true if undefined

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon">
            <IconDotsVertical className="size-4" />
            <span className="sr-only">{t("openMenu")}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-40">
          <DropdownMenuItem
            onClick={() => router.push(`/users/${user.id}/edit`)}
          >
            {t("edit")}
          </DropdownMenuItem>
          {isActive ? (
            <DropdownMenuItem
              onClick={() => setDeactivateDialogOpen(true)}
              className="text-destructive focus:text-destructive"
            >
              {t("deactivate")}
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem onClick={() => setActivateDialogOpen(true)}>
              {t("activate")}
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmDialog
        open={deactivateDialogOpen}
        onOpenChange={setDeactivateDialogOpen}
        onConfirm={handleDeactivate}
        title="Deactivate User"
        description={`Are you sure you want to deactivate ${user.email}? They will not be able to log in or access the system.`}
        confirmText="Deactivate"
        cancelText="Cancel"
        variant="destructive"
      />
      <ConfirmDialog
        open={activateDialogOpen}
        onOpenChange={setActivateDialogOpen}
        onConfirm={handleActivate}
        title="Activate User"
        description={`Are you sure you want to activate ${user.email}? They will be able to log in and access the system.`}
        confirmText="Activate"
        cancelText="Cancel"
      />
    </>
  )
}

function TableCellViewer({ user }: { user: UserRecord }) {
  const isMobile = useIsMobile()
  const t = useTranslations("common")
  const [open, setOpen] = React.useState(false)

  const displayName =
    user.firstName || user.lastName
      ? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim()
      : user.email

  return (
    <>
      <Button
        variant="link"
        className="text-foreground w-fit px-0 text-left"
        onClick={(e) => {
          e.stopPropagation()
          setOpen(true)
        }}
      >
        {displayName}
      </Button>
      <Drawer
        direction={isMobile ? "bottom" : "right"}
        open={open}
        onOpenChange={setOpen}
      >
        <DrawerContent>
          <DrawerHeader className="gap-1">
            <DrawerTitle>{displayName}</DrawerTitle>
            <DrawerDescription>{user.email}</DrawerDescription>
          </DrawerHeader>
          <div className="flex flex-col gap-4 overflow-y-auto px-4 text-sm">
            {!isMobile && <Separator />}
            <form className="flex flex-col gap-4">
              <div className="flex flex-col gap-3">
                <Label htmlFor="email">{t("email")}</Label>
                <Input id="email" defaultValue={user.email} disabled />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-3">
                  <Label htmlFor="firstName">{t("firstName")}</Label>
                  <Input
                    id="firstName"
                    defaultValue={user.firstName ?? ""}
                  />
                </div>
                <div className="flex flex-col gap-3">
                  <Label htmlFor="lastName">{t("lastName")}</Label>
                  <Input
                    id="lastName"
                    defaultValue={user.lastName ?? ""}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-3">
                  <Label htmlFor="role">{t("role")}</Label>
                  <Select defaultValue={user.role}>
                    <SelectTrigger id="role" className="w-full">
                      <SelectValue placeholder={t("selectRole")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="staff">Staff</SelectItem>
                      <SelectItem value="user">User</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-3">
                  <Label htmlFor="phone">{t("phone")}</Label>
                  <Input
                    id="phone"
                    defaultValue={user.phone ?? ""}
                    placeholder="+1 555-0123"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-3">
                <Label htmlFor="address">{t("address")}</Label>
                <Input
                  id="address"
                  defaultValue={user.address ?? ""}
                  placeholder="123 Clinic St"
                />
              </div>
              {!isMobile && (
                <>
                  <Separator />
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-muted-foreground text-xs uppercase mb-1">
                        Created
                      </p>
                      <p className="text-sm">
                        {user.createdAt
                          ? new Date(user.createdAt).toLocaleString()
                          : "N/A"}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs uppercase mb-1">
                        Last Login
                      </p>
                      <p className="text-sm">
                        {user.lastLoginAt
                          ? new Date(user.lastLoginAt).toLocaleString()
                          : "Never"}
                      </p>
                    </div>
                  </div>
                </>
              )}
            </form>
          </div>
          <DrawerFooter>
            <Button>{t("save")}</Button>
            <DrawerClose asChild>
              <Button variant="outline">{t("cancel")}</Button>
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  )
}

export function UsersTable({
  data,
  loading = false,
  error = null,
  onRefresh,
  isRefreshing = false,
}: {
  data: UserRecord[]
  loading?: boolean
  error?: string | null
  onRefresh?: () => void
  isRefreshing?: boolean
}) {
  const router = useRouter()
  const t = useTranslations("common")
  const [searchQuery, setSearchQuery] = React.useState("")
  const [roleFilter, setRoleFilter] = React.useState<"all" | "admin" | "staff">(
    "all",
  )
  const [statusFilter, setStatusFilter] = React.useState<"all" | "active" | "inactive">(
    "all",
  )
  
  // Filter users based on search query, role, and status (client-side filtering)
  const filteredUsers = React.useMemo(() => {
    let result = data

    if (roleFilter && roleFilter !== "all") {
      const roleQuery = roleFilter.toLowerCase()
      result = result.filter(
        (user) => user.role?.toLowerCase() === roleQuery,
      )
    }

    if (statusFilter !== "all") {
      result = result.filter((user) => {
        const isActive = user.isActive !== false
        return statusFilter === "active" ? isActive : !isActive
      })
    }

    if (!searchQuery || searchQuery.trim() === "") {
      return result
    }

    const query = searchQuery.toLowerCase()

    return result.filter((user) => {
      const email = user.email?.toLowerCase() || ""
      const firstName = user.firstName?.toLowerCase() || ""
      const lastName = user.lastName?.toLowerCase() || ""
      const fullName = `${firstName} ${lastName}`.trim()
      return (
        email.includes(query) ||
        fullName.includes(query) ||
        firstName.includes(query) ||
        lastName.includes(query)
      )
    })
  }, [data, searchQuery, roleFilter, statusFilter])
  
  const columns: ColumnDef<UserRecord>[] = [
    {
      accessorKey: "email",
      header: t("users"),
      cell: ({ row }) => {
        const user = row.original
        return (
          <div className="flex flex-col">
            <TableCellViewer user={user} />
            <span className="text-xs text-muted-foreground">{user.email}</span>
          </div>
        )
      },
      enableHiding: false,
    },
    {
      accessorKey: "role",
      header: t("role"),
      cell: ({ row }) => (
        <Badge variant="outline" className="capitalize w-fit">
          {row.original.role.toLowerCase()}
        </Badge>
      ),
    },
    {
      accessorKey: "isActive",
      header: "Status",
      cell: ({ row }) => {
        const isActive = row.original.isActive !== false
        return (
          <Badge
            variant={isActive ? "default" : "secondary"}
            className="w-fit"
          >
            {isActive ? "Active" : "Inactive"}
          </Badge>
        )
      },
    },
    {
      accessorKey: "phone",
      header: t("phone"),
      cell: ({ row }) => row.original.phone ?? "—",
    },
    {
      accessorKey: "lastLoginAt",
      header: "Last Login",
      cell: ({ row }) =>
        row.original.lastLoginAt
          ? new Date(row.original.lastLoginAt).toLocaleString()
          : "Never",
    },
    {
      id: "actions",
      cell: ({ row }) => <UserActionsCell user={row.original} />,
    },
  ]

  const toolbarLeft = (
    <>
      <SearchInput
        value={searchQuery}
        onChange={setSearchQuery}
        placeholder="Search users by email, name..."
      />
      {onRefresh && (
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="shrink-0"
          onClick={onRefresh}
          disabled={isRefreshing}
        >
          <IconRefresh className="size-4" />
          <span className="sr-only">{t("refresh")}</span>
        </Button>
      )}
      <Select
        value={statusFilter}
        onValueChange={(value: "all" | "active" | "inactive") =>
          setStatusFilter(value)
        }
      >
        <SelectTrigger className="w-40">
          <SelectValue placeholder="All Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Status</SelectItem>
          <SelectItem value="active">Active</SelectItem>
          <SelectItem value="inactive">Inactive</SelectItem>
        </SelectContent>
      </Select>
      <Select
        value={roleFilter}
        onValueChange={(value: "all" | "admin" | "staff") =>
          setRoleFilter(value)
        }
      >
        <SelectTrigger className="w-40">
          <SelectValue placeholder="All roles" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All roles</SelectItem>
          <SelectItem value="admin">Admins</SelectItem>
          <SelectItem value="staff">Staff</SelectItem>
        </SelectContent>
      </Select>
    </>
  )

  return (
    <DataTable
      data={filteredUsers}
      columns={columns}
      enableRowSelection={false}
      enableColumnVisibility={true}
      enablePagination={true}
      enableSorting={true}
      addButton={{
        label: t("addUser"),
        onClick: () => router.push("/users/new"),
      }}
      toolbarLeft={toolbarLeft}
      getRowId={(row) => row.id}
      loading={loading}
      error={error}
    />
  )
}
