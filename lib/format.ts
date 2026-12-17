import { FREQUENCY_SHORT } from "@/lib/constants/jobs"

const MONTHS = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
]

/* "2025-06-30" → "Jun 30, 2025" */
export function formatDeadline(iso: string) {
    if (!iso) return "—"

    const [year, month, day] = iso.split("-").map(Number)
    const label = MONTHS[month - 1]
    if (!label) return iso

    return `${label} ${String(day).padStart(2, "0")}, ${year}`
}

const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const WEEK = 7 * DAY

/* ISO timestamp → "Dec 12, 2026".
   UTC is used so the server and client always render the same label. */
export function formatDate(iso: string) {
    const date = new Date(iso)
    if (Number.isNaN(date.getTime())) return "—"

    return `${MONTHS[date.getUTCMonth()]} ${String(date.getUTCDate()).padStart(2, "0")}, ${date.getUTCFullYear()}`
}

/* "Jane Doe" → "JD"; falls back to the email when the name is missing. */
export function getInitials(name?: string | null, email?: string | null) {
    const source = (name ?? "").trim() || (email ?? "").trim()
    if (!source) return "?"

    const parts = source.split(/[\s@._-]+/).filter(Boolean)

    if (parts.length >= 2) {
        return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    }

    return source.slice(0, 2).toUpperCase()
}

/* ISO timestamp → "2 hours ago" (used by the My Applications table) */
export function formatRelativeTime(iso: string, now = Date.now()) {
    const time = new Date(iso).getTime()
    if (Number.isNaN(time)) return "—"

    const diff = Math.max(0, now - time)

    if (diff < HOUR) {
        const minutes = Math.max(1, Math.floor(diff / MINUTE))
        return `${minutes} minute${minutes === 1 ? "" : "s"} ago`
    }

    if (diff < DAY) {
        const hours = Math.floor(diff / HOUR)
        return `${hours} hour${hours === 1 ? "" : "s"} ago`
    }

    if (diff < WEEK) {
        const days = Math.floor(diff / DAY)
        return `${days} day${days === 1 ? "" : "s"} ago`
    }

    if (diff < 5 * WEEK) {
        const weeks = Math.floor(diff / WEEK)
        return `${weeks} week${weeks === 1 ? "" : "s"} ago`
    }

    const months = Math.floor(diff / (30 * DAY))
    return `${months} month${months === 1 ? "" : "s"} ago`
}

/* "per year" salaries are shown as $90k instead of $90000 */
export function formatMoney(amount: number, frequency: string) {
    if (frequency === "per year" && amount >= 1000) return `$${amount / 1000}k`
    return `$${amount}`
}

/* "$25 - $40 / hr" */
export function formatCompensation(minSalary: number, maxSalary: number, frequency: string) {
    if (!minSalary && !maxSalary) return "Not specified"

    const suffix = FREQUENCY_SHORT[frequency] ?? frequency
    return `${formatMoney(minSalary, frequency)} - ${formatMoney(maxSalary, frequency)} / ${suffix}`
}
