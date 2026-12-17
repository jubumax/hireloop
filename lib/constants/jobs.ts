/* Shared job option lists and display maps.
   These were previously duplicated across the New Job and Manage Jobs pages. */

/* Options from the Figma "Add New Job" design */
export const JOB_TYPES = [
    { value: "full-time", label: "Full-time" },
    { value: "part-time", label: "Part-time" },
    { value: "contract", label: "Contract" },
    { value: "internship", label: "Internship" },
] as const

export const CATEGORIES = [
    "Engineering & Tech",
    "Design",
    "Product",
    "Marketing",
    "Data & AI",
    "Other",
] as const

export const FREQUENCIES = [
    "per hour",
    "per day",
    "per week",
    "per month",
    "per year",
] as const

/* Department colors from the Figma */
export const CATEGORY_COLORS: Record<string, string> = {
    "Engineering & Tech": "text-[#38BDF8]",
    Design: "text-[#F97316]",
    Product: "text-[#4ADE80]",
    Marketing: "text-[#C3C0FF]",
    "Data & AI": "text-[#C7D2FE]",
    Other: "text-[#A1A4AA]",
}

/* Short form used in the compensation column ("per hour" → "hr") */
export const FREQUENCY_SHORT: Record<string, string> = {
    "per hour": "hr",
    "per day": "day",
    "per week": "wk",
    "per month": "mo",
    "per year": "yr",
}

/* "full-time" → "Full-time" (falls back to the raw value) */
export function getJobTypeLabel(value: string) {
    return JOB_TYPES.find((type) => type.value === value)?.label ?? value
}

/* Browse Jobs sort options, in the order shown in the Figma */
export const JOB_SORT_OPTIONS = [
    { value: "recent", label: "Most Recent" },
    { value: "salary", label: "Highest Salary" },
    { value: "relevant", label: "Most Relevant" },
    { value: "oldest", label: "Oldest" },
] as const
