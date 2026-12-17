import type { Metadata } from "next"

import { redirect } from "next/navigation"

import { SiteNavbar } from "@/components/site-navbar"
import { PaymentCheckout } from "@/components/payment/payment-checkout"

import { getSession } from "@/lib/core/server"
import { getUserPremiumById } from "@/lib/api/users"
import { withRedirect } from "@/lib/auth-redirect"
import { getPlan, planForRole } from "@/lib/plans"

export const metadata: Metadata = {
    title: "Checkout — Hireloop",
    description:
        "Upgrade to Hireloop Pro or RecruiterPro and continue to secure checkout.",
}

export default async function PaymentPage({
    searchParams,
}: {
    searchParams: Promise<{ canceled?: string; plan?: string }>
}) {
    const { canceled } = await searchParams

    const session = await getSession()
    const user = session?.user

    if (!user) {
        redirect(withRedirect("/sign-in", "/payment"))
    }

    const plan = getPlan(planForRole(user.role))

    /* Premium is a single flag for both roles — don't charge twice. */
    const isPremium = await getUserPremiumById(user.id)
        .then((status) => Boolean(status?.premium))
        .catch(() => false)

    if (isPremium) {
        redirect(plan.dashboardHref)
    }

    return (
        <div className="min-h-svh bg-[#08080A] text-[#EDEDEF]">
            <SiteNavbar />
            <PaymentCheckout plan={plan} canceled={canceled} />
        </div>
    )
}
