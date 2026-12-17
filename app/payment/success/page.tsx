import type { Metadata } from "next"
import type Stripe from "stripe"

import Link from "next/link"
import { redirect } from "next/navigation"

import {
    ArrowRightIcon,
    BadgeCheckIcon,
    CalendarDaysIcon,
    CheckIcon,
    CircleAlertIcon,
    CreditCardIcon,
    MailIcon,
    ReceiptTextIcon,
    ShieldCheckIcon,
    SparklesIcon,
} from "lucide-react"

import { SiteNavbar } from "@/components/site-navbar"
import { CopyButton } from "@/components/payment/copy-button"
import { stripe } from "@/lib/stripe"
import {
    checkoutVerify,
    type CheckoutVerification,
} from "@/lib/actions/payments"
import { getPlan, type PlanConfig } from "@/lib/plans"

export const metadata: Metadata = {
    title: "Payment successful — Hireloop",
    description: "Your Hireloop payment was received.",
}

/* Stripe amounts are in the smallest currency unit (e.g. cents). */
function formatMoney(amount: number | null, currency: string | null) {
    if (amount == null) return "—"

    const code = (currency ?? "usd").toUpperCase()

    try {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: code,
        }).format(amount / 100)
    } catch {
        return `${(amount / 100).toFixed(2)} ${code}`
    }
}

function formatDate(unixSeconds: number | null | undefined) {
    if (!unixSeconds) return "—"

    return new Intl.DateTimeFormat("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
    }).format(new Date(unixSeconds * 1000))
}

/*
 * The transaction ID lives on the PaymentIntent.
 *
 * One-time payments expose it directly on the Checkout Session. Recurring
 * (subscription) sessions usually leave `payment_intent` null, so we read the
 * first payment on the session's invoice instead.
 */
async function resolveTransaction(
    session: Stripe.Checkout.Session
): Promise<{ id: string | null; created: number | null }> {
    const intent = session.payment_intent

    if (intent && typeof intent === "object") {
        return { id: intent.id, created: intent.created }
    }

    if (typeof intent === "string") {
        return { id: intent, created: null }
    }

    const invoiceId =
        typeof session.invoice === "string"
            ? session.invoice
            : session.invoice?.id

    if (invoiceId) {
        try {
            const invoice = await stripe.invoices.retrieve(invoiceId, {
                expand: ["payments.data.payment.payment_intent"],
            })
            const invoiceIntent =
                invoice.payments?.data?.[0]?.payment?.payment_intent

            if (invoiceIntent && typeof invoiceIntent === "object") {
                return { id: invoiceIntent.id, created: invoiceIntent.created }
            }

            if (typeof invoiceIntent === "string") {
                return { id: invoiceIntent, created: null }
            }
        } catch (error) {
            console.error("Could not load the invoice payment intent:", error)
        }
    }

    return { id: null, created: null }
}

function PaymentShell({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-svh bg-[#08080A] text-[#EDEDEF]">
            <SiteNavbar />

            <main className="relative flex items-center justify-center overflow-hidden px-4 pt-6 pb-16">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 left-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/3 rounded-full bg-[#1E3A8A]/10 blur-[120px]"
                />
                <div className="relative w-full max-w-lg">{children}</div>
            </main>
        </div>
    )
}

function PaymentErrorCard({ message }: { message: string }) {
    return (
        <section className="rounded-2xl border border-white/[0.07] bg-[#141418] p-8 text-center shadow-[0px_25px_50px_-12px_rgba(0,0,0,0.5),inset_0px_1px_0px_rgba(255,255,255,0.035)]">
            <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-[#EF4444]/15 text-[#EF4444]">
                <CircleAlertIcon className="size-8" aria-hidden="true" />
            </span>

            <h1 className="mt-5 font-heading text-xl font-semibold tracking-[-0.02em] text-[#EDEDEF]">
                We couldn&apos;t verify this payment
            </h1>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#9CA3AF]">
                {message}
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Link
                    href="/payment"
                    className="flex h-11 flex-1 items-center justify-center rounded-xl bg-white text-sm font-semibold text-black transition-colors hover:bg-[#EDEDEF]"
                >
                    Back to checkout
                </Link>
                <Link
                    href="/browse-jobs"
                    className="flex h-11 flex-1 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                >
                    Browse jobs
                </Link>
            </div>
        </section>
    )
}

function DetailTile({
    icon,
    label,
    value,
    valueClassName,
}: {
    icon: React.ReactNode
    label: string
    value: string
    valueClassName?: string
}) {
    return (
        <div className="rounded-xl border border-white/[0.06] bg-[#101013] p-3.5">
            <dt className="flex items-center gap-1.5 text-[11px] font-medium tracking-[0.04em] text-[#808089] uppercase">
                {icon}
                {label}
            </dt>
            <dd
                title={value}
                className={`mt-1.5 truncate text-sm font-semibold ${valueClassName ?? "text-white"}`}
            >
                {value}
            </dd>
        </div>
    )
}

function SuccessCard({
    session,
    plan,
    transaction,
    accountUpgraded,
}: {
    session: Stripe.Checkout.Session
    plan: PlanConfig
    transaction: { id: string | null; created: number | null }
    accountUpgraded: boolean
}) {
    /* The transaction ID lives on the PaymentIntent. */
    const transactionId = transaction.id ?? "—"
    const amount = formatMoney(session.amount_total, session.currency)
    const email =
        session.customer_details?.email ?? session.customer_email ?? null
    const planLabel =
        session.line_items?.data[0]?.description || plan.name
    const date = formatDate(transaction.created ?? session.created)

    return (
        <section className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#141418] px-6 py-8 shadow-[0px_25px_50px_-12px_rgba(0,0,0,0.5),inset_0px_1px_0px_rgba(255,255,255,0.035)] sm:px-8">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-14 left-1/2 h-24 w-72 -translate-x-1/2 rounded-full bg-[#3B82F6]/15 blur-2xl"
            />

            <div className="relative flex flex-col items-center text-center">
                <span className="flex size-16 items-center justify-center rounded-full bg-[#10B981]/20 text-[#10B981] ring-4 ring-[#10B981]/5">
                    <CheckIcon
                        className="size-8"
                        strokeWidth={3}
                        aria-hidden="true"
                    />
                </span>

                <span className="mt-5 rounded-full border border-[#3B82F6]/20 bg-[#3B82F6]/10 px-2.5 py-1 text-[11px] font-medium tracking-[0.08em] text-[#60A5FA] uppercase">
                    Upgrade successful
                </span>

                <h1 className="mt-4 font-heading text-[22px] leading-7 font-semibold tracking-[-0.02em] text-[#EDEDEF]">
                    {plan.successHeading}
                </h1>

                <p className="mt-3 max-w-md text-base leading-[26px] text-[#9CA3AF]">
                    Your payment of{" "}
                    <span className="font-semibold text-white">{amount}</span>{" "}
                    was received perfectly.
                </p>
                <p className="mt-1 max-w-md text-[13px] leading-5 text-[#9CA3AF]">
                    {plan.successNote}{" "}
                    <span className="font-medium text-[#34D399]">
                        You may need to re-authenticate to see the effect.
                    </span>
                </p>
            </div>

            {/* Transaction ID from payment_intent.id */}
            <div className="relative mt-7 rounded-xl border border-[#2E2E33] bg-black/30 p-4">
                <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2 text-[11px] font-bold tracking-[0.08em] text-[#808089] uppercase">
                        <ReceiptTextIcon
                            className="size-3.5"
                            aria-hidden="true"
                        />
                        Transaction ID
                    </span>
                    {transactionId !== "—" && (
                        <CopyButton
                            value={transactionId}
                            label="Transaction ID"
                        />
                    )}
                </div>

                <p
                    title={transactionId}
                    className="mt-2 truncate font-mono text-sm text-[#EDEDEF]"
                >
                    {transactionId}
                </p>
                <p className="mt-1 text-xs leading-5 text-[#71717A]">
                    Keep this ID handy for support or refund requests.
                </p>
            </div>

            <dl className="relative mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <DetailTile
                    icon={
                        <CreditCardIcon
                            className="size-3.5"
                            aria-hidden="true"
                        />
                    }
                    label="Amount paid"
                    value={amount}
                />
                <DetailTile
                    icon={
                        <BadgeCheckIcon
                            className="size-3.5"
                            aria-hidden="true"
                        />
                    }
                    label="Status"
                    value="Paid"
                    valueClassName="text-[#22C55E]"
                />
                <DetailTile
                    icon={
                        <SparklesIcon
                            className="size-3.5"
                            aria-hidden="true"
                        />
                    }
                    label="Plan"
                    value={planLabel}
                />
                <DetailTile
                    icon={
                        <CalendarDaysIcon
                            className="size-3.5"
                            aria-hidden="true"
                        />
                    }
                    label="Date"
                    value={date}
                />
            </dl>

            {email && (
                <p className="relative mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-[#808089]">
                    <MailIcon className="size-3.5 shrink-0" aria-hidden="true" />
                    Receipt sent to {email}
                </p>
            )}

            {!accountUpgraded && (
                <p className="relative mt-4 rounded-lg border border-[#F59E0B]/20 bg-[#F59E0B]/10 px-3 py-2 text-xs leading-5 text-[#F59E0B]">
                    Your payment is confirmed, but we couldn&apos;t update your
                    account automatically. Please contact support with the
                    transaction ID above.
                </p>
            )}

            <Link
                href={plan.dashboardHref}
                className="relative mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-white text-sm font-semibold text-black transition-colors hover:bg-[#EDEDEF]"
            >
                {plan.dashboardLabel}
                <ArrowRightIcon className="size-4" aria-hidden="true" />
            </Link>

            <p className="relative mt-4 flex items-center justify-center gap-1.5 text-xs text-[#71717A]">
                <ShieldCheckIcon className="size-3.5" aria-hidden="true" />
                Payment securely processed by Stripe
            </p>
        </section>
    )
}

export default async function PaymentSuccessPage({
    searchParams,
}: {
    searchParams: Promise<{ session_id?: string }>
}) {
    const { session_id } = await searchParams

    if (!session_id) {
        return (
            <PaymentShell>
                <PaymentErrorCard message="This link is missing its checkout session. If you were charged, contact support with your receipt." />
            </PaymentShell>
        )
    }

    let session: Stripe.Checkout.Session

    try {
        session = await stripe.checkout.sessions.retrieve(session_id, {
            expand: ["line_items", "payment_intent"],
        })
    } catch (error) {
        console.error("Could not retrieve Stripe checkout session:", error)
        return (
            <PaymentShell>
                <PaymentErrorCard message="We couldn't find this checkout session. It may have expired or already been used." />
            </PaymentShell>
        )
    }

    if (session.status === "open") {
        return redirect("/payment")
    }

    if (session.status !== "complete" || session.payment_status !== "paid") {
        return redirect("/payment")
    }

    const plan = getPlan(session.metadata?.plan)
    const transaction = await resolveTransaction(session)

    let verification: CheckoutVerification | null = null

    try {
        verification = await checkoutVerify(session_id)
    } catch (error) {
        console.error("Could not verify checkout with the API:", error)
    }

    const alreadyVerified = verification?.message === "Payment already verified."
    const accountUpgraded = Boolean(verification?.success) || alreadyVerified

    return (
        <PaymentShell>
            <SuccessCard
                session={session}
                plan={plan}
                transaction={transaction}
                accountUpgraded={accountUpgraded}
            />
        </PaymentShell>
    )
}
