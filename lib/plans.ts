/*
 * Premium plan configuration shared by the payment page, the checkout API
 * and the payment-success receipt.
 *
 * Seeker → Hireloop Pro (one-time $20 payment).
 * Recruiter → RecruiterPro ($79/month subscription, unlimited job posts).
 */

export type PlanId = "seeker" | "recruiter"

export type CheckoutMode = "payment" | "subscription"

export type PlanConfig = {
    id: PlanId
    name: string
    tagline: string
    price: number
    interval: string
    billingLabel: string
    features: readonly string[]
    /* Stripe Price ID used by the checkout API */
    priceId: string
    /* Stripe Checkout mode — recurring prices require "subscription" */
    mode: CheckoutMode
    backHref: string
    backLabel: string
    dashboardHref: string
    dashboardLabel: string
    successHeading: string
    successNote: string
}

/* Non-premium recruiters may publish at most this many jobs. */
export const FREE_RECRUITER_JOB_LIMIT = 5

export const PLANS = {
    seeker: {
        id: "seeker",
        name: "Hireloop Pro Plan",
        tagline: "Access to all seeker features",
        price: 20,
        interval: "month",
        billingLabel: "Hireloop Pro (monthly)",
        features: [
            "Unlimited job applications",
            "Priority application review",
            "Advanced filters and job alerts",
            "Dedicated support",
        ],
        priceId: "price_1UkxiQJHlNGiPjviLWHH4Qq5",
        mode: "payment",
        backHref: "/browse-jobs",
        backLabel: "Back to jobs",
        dashboardHref: "/dashboard/seeker/applications",
        dashboardLabel: "Go to My Applications",
        successHeading: "Welcome to Hireloop Pro",
        successNote: "All premium features are unlocked on your account.",
    },
    recruiter: {
        id: "recruiter",
        name: "RecruiterPro Plan",
        tagline: "Unlimited hiring, one flat price",
        price: 79,
        interval: "month",
        billingLabel: "RecruiterPro (monthly)",
        features: [
            "Unlimited job posts",
            "Reach every job seeker on Hireloop",
            "Priority placement in search results",
            "Applicant insights and analytics",
            "Dedicated recruiter support",
        ],
        priceId: "price_1UlZAdJHlNGiPjviwndvvKh8",
        mode: "subscription",
        backHref: "/dashboard/recruiter/jobs",
        backLabel: "Back to manage jobs",
        dashboardHref: "/dashboard/recruiter/jobs",
        dashboardLabel: "Go to Manage Jobs",
        successHeading: "Welcome to RecruiterPro",
        successNote:
            "Unlimited job posting is now unlocked on your account.",
    },
} as const satisfies Record<PlanId, PlanConfig>

export function isPlanId(value: unknown): value is PlanId {
    return value === "seeker" || value === "recruiter"
}

/* Recruiters upgrade to RecruiterPro; everyone else gets Hireloop Pro. */
export function planForRole(role?: string | null): PlanId {
    return role === "recruiter" ? "recruiter" : "seeker"
}

export function getPlan(id: unknown): PlanConfig {
    return PLANS[isPlanId(id) ? id : "seeker"]
}
