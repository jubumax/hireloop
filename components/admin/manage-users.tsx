"use client"

import { useMemo, useState } from "react"

import { SearchIcon } from "lucide-react"

import { UserRoleSelect } from "@/components/admin/user-role-select"
import { toast } from "@/components/ui/toast"

import { updateUserRole } from "@/lib/actions/users"
import {
    USER_ROLE_META,
    USER_ROLES,
    USER_STATUS_META,
} from "@/lib/constants/users"
import { formatDate, formatRelativeTime, getInitials } from "@/lib/format"
import type { ManagedUser, UserRole } from "@/lib/types/users"

import { cn } from "cn"

type RoleFilter = UserRole | "all"

const headerCell =
    "px-4 py-3.5 text-left text-xs font-semibold tracking-[0.06em] text-[#A0A0AB] uppercase whitespace-nowrap"
const bodyCell = "px-4 py-4 align-middle whitespace-nowrap"

const DAY_MS = 24 * 60 * 60 * 1000

/* Share of all users, rounded to a whole percentage. */
function percentOfTotal(count: number, total: number) {
    return total > 0 ? Math.round((count / total) * 100) : 0
}

/* Admin Users Management: search, role filter, and a per-row role control.
   Role changes are optimistic and roll back if the API rejects them. */
export function ManageUsers({
    users,
    total,
    now,
}: {
    users: ManagedUser[]
    total: number
    now: number
}) {
    const [search, setSearch] = useState("")
    const [roleFilter, setRoleFilter] = useState<RoleFilter>("all")

    /* Draft roles sit on top of the server data, so filtering or searching
       does not throw away a change the admin just made. */
    const [roleDrafts, setRoleDrafts] = useState<Record<string, UserRole>>({})

    const roleOf = (user: ManagedUser) => roleDrafts[user.id] ?? user.role

    const roleCounts = useMemo(() => {
        const counts: Record<UserRole, number> = {
            seeker: 0,
            recruiter: 0,
            admin: 0,
        }

        for (const user of users) {
            counts[roleDrafts[user.id] ?? user.role] += 1
        }

        return counts
    }, [users, roleDrafts])

    const filtered = useMemo(() => {
        const query = search.trim().toLowerCase()

        return users.filter((user) => {
            const role = roleDrafts[user.id] ?? user.role

            if (roleFilter !== "all" && role !== roleFilter) return false
            if (!query) return true

            return `${user.name} ${user.email}`.toLowerCase().includes(query)
        })
    }, [users, search, roleFilter, roleDrafts])

    const handleRoleChange = async (userId: string, role: UserRole) => {
        const user = users.find((item) => item.id === userId)
        const previousRole = roleDrafts[userId] ?? user?.role

        /* Update the row immediately; roll back if the request fails. */
        setRoleDrafts((current) => ({ ...current, [userId]: role }))

        try {
            await updateUserRole(userId, role)

            toast.add({
                title: "Role updated",
                description: `${user?.name ?? "User"} is now ${USER_ROLE_META[role].label}.`,
            })
        } catch (error) {
            setRoleDrafts((current) => {
                const next = { ...current }

                if (!previousRole || previousRole === user?.role) {
                    delete next[userId]
                } else {
                    next[userId] = previousRole
                }

                return next
            })

            toast.add({
                title: "Could not update role",
                description:
                    error instanceof Error
                        ? error.message
                        : "Something went wrong. Please try again.",
                type: "error",
            })
        }
    }

    const newUsers24h = useMemo(() => {
        return users.filter((user) => {
            const createdAt = new Date(user.createdAt).getTime()

            return (
                !Number.isNaN(createdAt) &&
                createdAt <= now &&
                now - createdAt <= DAY_MS
            )
        }).length
    }, [users, now])

    const stats = [
        {
            label: "Total Users",
            value: total,
            meta:
                newUsers24h > 0
                    ? `+${newUsers24h} in last 24h`
                    : "No new users in 24h",
            metaTone:
                newUsers24h > 0 ? "text-[#22C55E]" : "text-[#6E6E78]",
            valueTone: "text-[#EDEDEF]",
        },
        {
            label: "Admin",
            value: roleCounts.admin,
            meta: `${percentOfTotal(roleCounts.admin, total)}% of total`,
            metaTone: "text-[#6E6E78]",
            valueTone: "text-[#F59E0B]",
        },
        {
            label: "Recruiters",
            value: roleCounts.recruiter,
            meta: `${percentOfTotal(roleCounts.recruiter, total)}% of total`,
            metaTone: "text-[#22C55E]",
            valueTone: "text-[#C3C0FF]",
        },
        {
            label: "Seekers",
            value: roleCounts.seeker,
            meta: `${percentOfTotal(roleCounts.seeker, total)}% of total`,
            metaTone: "text-[#6E6E78]",
            valueTone: "text-[#60A5FA]",
        },
    ]

    return (
        <div className="flex flex-col gap-6">
            {/* Overview cards */}
            <section
                aria-label="User overview"
                className="grid grid-cols-2 gap-4 xl:grid-cols-4"
            >
                {stats.map((card) => (
                    <StatCard key={card.label} {...card} />
                ))}
            </section>

            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                    role="group"
                    aria-label="Filter users by role"
                    className="flex flex-wrap items-center gap-1 rounded-lg border border-white/[0.07] bg-[#1A1A1F] p-1"
                >
                    {(["all", ...USER_ROLES] as const).map((role) => {
                        const active = roleFilter === role
                        const label =
                            role === "all"
                                ? "All"
                                : USER_ROLE_META[role].label
                        const count =
                            role === "all" ? users.length : roleCounts[role]

                        return (
                            <button
                                key={role}
                                type="button"
                                aria-pressed={active}
                                onClick={() => setRoleFilter(role)}
                                className={cn(
                                    "flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-[13px] leading-5 transition-colors",
                                    active
                                        ? "border-white/10 bg-[#1A1A1F] text-[#EDEDEF]"
                                        : "border-transparent text-[#A0A0AB] hover:text-white"
                                )}
                            >
                                {label}
                                <span
                                    className={cn(
                                        "rounded-full px-1.5 text-[10px] font-semibold",
                                        active
                                            ? "bg-white/10 text-white"
                                            : "bg-white/[0.04] text-[#6E6E78]"
                                    )}
                                >
                                    {count}
                                </span>
                            </button>
                        )
                    })}
                </div>

                <div className="relative w-full sm:w-72">
                    <SearchIcon
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#828997]"
                    />
                    <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search by name or email..."
                        aria-label="Search users"
                        className="h-10 w-full rounded-lg border border-white/10 bg-[#0C0C0F] pr-3 pl-9 text-[13px] text-[#EDEDEF] transition-colors placeholder:text-[#828997] focus-visible:border-[#5C53FE] focus-visible:ring-2 focus-visible:ring-[#5C53FE]/30 focus-visible:outline-none"
                    />
                </div>
            </div>

            {/* Users table */}
            <section className="overflow-hidden rounded-2xl border border-[#232327] bg-[#151516] shadow-[0px_8px_10px_-6px_rgba(0,0,0,0.1),0px_20px_25px_-5px_rgba(0,0,0,0.1)]">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px] border-collapse">
                        <thead>
                            <tr className="border-b border-[#232327] bg-[#0B0B0C]">
                                <th
                                    scope="col"
                                    className={`${headerCell} pl-5`}
                                >
                                    User
                                </th>
                                <th scope="col" className={headerCell}>
                                    Role
                                </th>
                                <th scope="col" className={headerCell}>
                                    Joined
                                </th>
                                <th
                                    scope="col"
                                    className={`${headerCell} pr-5`}
                                >
                                    Status
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {filtered.map((user) => (
                                <UserRow
                                    key={user.id}
                                    user={user}
                                    role={roleOf(user)}
                                    onRoleChange={(role) =>
                                        handleRoleChange(user.id, role)
                                    }
                                    now={now}
                                />
                            ))}

                            {filtered.length === 0 && (
                                <tr className="border-t border-[#232327]">
                                    <td
                                        colSpan={4}
                                        className="px-6 py-16 text-center"
                                    >
                                        <p className="text-[13px] leading-5 text-[#A0A0AB]">
                                            {search
                                                ? `No users match "${search}".`
                                                : "No users found for this role."}
                                        </p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="border-t border-[#232327] bg-[#0B0B0C] px-5 py-3">
                    <p className="text-[13px] leading-5 text-[#A0A0AB]">
                        Showing {filtered.length} of {users.length}{" "}
                        {users.length === 1 ? "user" : "users"}
                    </p>
                </div>
            </section>
        </div>
    )
}

function StatCard({
    label,
    value,
    meta,
    metaTone,
    valueTone,
}: {
    label: string
    value: number
    meta: string
    metaTone: string
    valueTone: string
}) {
    return (
        <div className="flex min-h-[136px] flex-col justify-between gap-4 rounded-xl border border-white/[0.07] bg-[#141418] px-5 py-5 shadow-[0px_1px_2px_rgba(0,0,0,0.35),inset_0px_1px_0px_rgba(255,255,255,0.035)]">
            <span className="text-[13px] leading-5 text-[#A0A0AB]">
                {label}
            </span>

            <div className="flex flex-col gap-1">
                <span
                    className={cn(
                        "text-[30px] leading-9 font-semibold tracking-[-0.02em]",
                        valueTone
                    )}
                >
                    {value}
                </span>
                <span className={cn("text-[13px] leading-5", metaTone)}>
                    {meta}
                </span>
            </div>
        </div>
    )
}

function UserRow({
    user,
    role,
    onRoleChange,
    now,
}: {
    user: ManagedUser
    role: UserRole
    onRoleChange: (role: UserRole) => void
    now: number
}) {
    return (
        <tr className="border-t border-[#232327] transition-colors hover:bg-white/[0.02] first:border-t-0">
            {/* User */}
            <td className={`${bodyCell} pl-5`}>
                <div className="flex items-center gap-3">
                    <span
                        aria-hidden="true"
                        className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#232327] text-xs font-semibold text-[#C3C0FF]"
                    >
                        {getInitials(user.name, user.email)}
                    </span>

                    <div className="flex min-w-0 flex-col">
                        <span className="truncate text-sm font-semibold leading-5 text-white">
                            {user.name}
                        </span>
                        <span className="truncate text-xs leading-5 text-[#A0A0AB]">
                            {user.email}
                        </span>
                    </div>
                </div>
            </td>

            {/* Role (per-row toggle) */}
            <td className={bodyCell}>
                <UserRoleSelect
                    value={role}
                    userName={user.name}
                    onChange={onRoleChange}
                />
            </td>

            {/* Joined */}
            <td className={bodyCell}>
                <div className="flex flex-col">
                    <span className="text-[13px] font-medium leading-5 text-white">
                        {formatDate(user.createdAt)}
                    </span>
                    <span className="text-[11px] leading-5 text-[#5A5A60]">
                        {formatRelativeTime(user.createdAt, now)}
                    </span>
                </div>
            </td>

            {/* Status */}
            <td className={`${bodyCell} pr-5`}>
                <div className="flex flex-col gap-1">
                    <UserStatusPill banned={user.banned} />
                    <span className="text-[11px] leading-5 text-[#5A5A60]">
                        {user.emailVerified
                            ? "Email verified"
                            : "Email unverified"}
                    </span>
                </div>
            </td>
        </tr>
    )
}

function UserStatusPill({ banned }: { banned: boolean }) {
    const meta = banned ? USER_STATUS_META.banned : USER_STATUS_META.active

    return (
        <span
            className={cn(
                "inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium",
                meta.className
            )}
        >
            <span
                aria-hidden="true"
                className={cn(
                    "size-1.5 rounded-full",
                    banned ? "bg-[#EF4444]" : "bg-[#22C55E]"
                )}
            />
            {meta.label}
        </span>
    )
}
