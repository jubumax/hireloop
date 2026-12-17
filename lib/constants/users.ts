import type { UserRole } from "@/lib/types/users"

/* Role values in the order they appear in filters and pickers. */
export const USER_ROLES = [
    "seeker",
    "recruiter",
    "admin",
] as const satisfies readonly UserRole[]

/* Badge colors for the role pills in the Users Management table. */
export const USER_ROLE_META: Record<
    UserRole,
    { label: string; className: string }
> = {
    seeker: {
        label: "Seeker",
        className: "border-[#60A5FA]/30 bg-[#60A5FA]/15 text-[#60A5FA]",
    },
    recruiter: {
        label: "Recruiter",
        className: "border-[#C3C0FF]/30 bg-[#C3C0FF]/15 text-[#C3C0FF]",
    },
    admin: {
        label: "Admin",
        className: "border-[#F59E0B]/30 bg-[#F59E0B]/15 text-[#F59E0B]",
    },
}

export const USER_ROLE_OPTIONS = USER_ROLES.map((value) => ({
    value,
    label: USER_ROLE_META[value].label,
}))

/* Account state shown in the Status column. */
export const USER_STATUS_META = {
    active: {
        label: "Active",
        className: "border-[#22C55E]/30 bg-[#22C55E]/15 text-[#22C55E]",
    },
    banned: {
        label: "Banned",
        className: "border-[#EF4444]/30 bg-[#EF4444]/15 text-[#EF4444]",
    },
} as const
