import type { JobStatus } from "@/lib/types/jobs"

import { cn } from "cn"

/* Active / Expired pill from the Manage Jobs table */
export function StatusPill({ status }: { status: JobStatus }) {
    const active = status === "active"

    return (
        <span
            className={cn(
                "flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium",
                active ? "bg-[#14532D]/40 text-[#4ADE80]" : "text-[#A0A0AB]"
            )}
        >
            <span
                aria-hidden="true"
                className={cn(
                    "size-1.5 rounded-full",
                    active ? "bg-[#4ADE80]" : "bg-[#5A5A60]"
                )}
            />
            {active ? "Active" : "Expired"}
        </span>
    )
}
