import type { ApplicationStatus, WorkSetup } from "@/lib/types/jobs"

/* Badge labels + colors from the Figma "My Applications" table. */
export const APPLICATION_STATUS_META: Record<
    ApplicationStatus,
    { label: string; className: string }
> = {
    applied: {
        label: "Applied",
        className: "border-white/10 bg-[#A1A4AA]/15 text-[#A1A4AA]",
    },
    review: {
        label: "Review",
        className: "border-[#F59E0B]/30 bg-[#F59E0B]/15 text-[#F59E0B]",
    },
    shortlisted: {
        label: "Shortlisted",
        className: "border-[#60A5FA]/30 bg-[#60A5FA]/15 text-[#60A5FA]",
    },
    interview: {
        label: "Interview",
        className: "border-[#C3C0FF]/30 bg-[#C3C0FF]/15 text-[#C3C0FF]",
    },
    offered: {
        label: "Offered",
        className: "border-[#22C55E]/30 bg-[#22C55E]/15 text-[#22C55E]",
    },
    rejected: {
        label: "Rejected",
        className: "border-[#EF4444]/30 bg-[#EF4444]/15 text-[#EF4444]",
    },
}

/* Status values in the order they appear in pickers and filters. */
export const APPLICATION_STATUS_OPTIONS = (
    Object.keys(APPLICATION_STATUS_META) as ApplicationStatus[]
).map((value) => ({
    value,
    label: APPLICATION_STATUS_META[value].label,
}))

export const WORK_SETUP_LABELS: Record<WorkSetup, string> = {
    remote: "Remote",
    hybrid: "Hybrid",
    "on-site": "On-site",
}
