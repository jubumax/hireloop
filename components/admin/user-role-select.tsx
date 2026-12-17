"use client"

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

import { USER_ROLE_META, USER_ROLE_OPTIONS } from "@/lib/constants/users"
import type { UserRole } from "@/lib/types/users"

import { cn } from "cn"

/* The per-row role button. It looks like the current role badge and opens
   the three platform roles: Seeker, Recruiter, Admin. */
export function UserRoleSelect({
    value,
    userName,
    onChange,
}: {
    value: UserRole
    userName: string
    onChange: (role: UserRole) => void
}) {
    const meta = USER_ROLE_META[value]

    return (
        <Select
            value={value}
            onValueChange={(nextRole) => onChange(nextRole as UserRole)}
            items={USER_ROLE_OPTIONS}
        >
            <SelectTrigger
                aria-label={`Change role for ${userName}`}
                className={cn(
                    "h-8 min-w-[136px] rounded-full px-3 text-xs font-medium",
                    meta.className
                )}
            >
                <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-[#1E1E21] text-white">
                {USER_ROLE_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                        {option.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    )
}
