"use client"

import { useEffect, useState } from "react"
import Link from "next/link"

import {
    ArrowLeftIcon,
    CheckIcon,
    CreditCardIcon,
    Loader2Icon,
    LockKeyholeIcon,
    SparklesIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"

import type { PlanConfig } from "@/lib/plans"

/* Plan copy comes from lib/plans so checkout, API and receipt stay in sync. */
export function PaymentCheckout({
    plan,
    canceled,
}: {
    plan: PlanConfig
    canceled?: string
}) {
    useEffect(() => {
        if (canceled) {
            console.log(
                "Order canceled -- continue to shop around and check out when you're ready."
            )
        }
    }, [canceled])

    const [isRedirecting, setIsRedirecting] = useState(false)

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()

        if (isRedirecting) return

        setIsRedirecting(true)

        try {
            /* Create a Stripe Checkout Session and send the browser there. */
            const response = await fetch("/api/checkout_sessions", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ plan: plan.id }),
            })
            const data = (await response.json()) as {
                url?: string
                error?: string
            }

            if (!response.ok || !data.url) {
                throw new Error(data.error ?? "Could not start checkout.")
            }

            window.location.assign(data.url)
        } catch (error) {
            setIsRedirecting(false)
            toast.add({
                title: "Could not start checkout",
                description:
                    error instanceof Error
                        ? error.message
                        : "Something went wrong. Please try again.",
                type: "error",
            })
        }
    }

    return (
        <main className="mx-auto w-full max-w-7xl px-4 pt-6 pb-16 md:px-6">
            <div className="mb-8">
                <Link
                    href={plan.backHref}
                    className="inline-flex items-center gap-2 text-sm font-medium text-[#A1A1AA] transition-colors hover:text-white"
                >
                    <ArrowLeftIcon className="size-4" aria-hidden="true" />
                    {plan.backLabel}
                </Link>

                <div className="mt-5 flex items-center gap-2 text-[11px] font-bold tracking-[0.12em] text-[#5C53FE] uppercase">
                    <LockKeyholeIcon className="size-3.5" aria-hidden="true" />
                    Secure checkout
                </div>

                <h1 className="mt-2 font-heading text-3xl font-semibold tracking-[-0.02em] text-[#EDEDEF] md:text-4xl">
                    Complete your payment
                </h1>
                <p className="mt-2 max-w-2xl text-base leading-7 text-[#A1A1AA]">
                    Review your plan and payment details, then continue to
                    Stripe&apos;s secure checkout.
                </p>
            </div>

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
                {/* Order summary */}
                <aside className="order-2 lg:order-1">
                    <div className="rounded-2xl border border-white/[0.07] bg-[#141418] p-6 shadow-[0px_1px_2px_rgba(0,0,0,0.35),inset_0px_1px_0px_rgba(255,255,255,0.035)]">
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex min-w-0 items-center gap-3">
                                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-[#5C53FA]/30 bg-[#5C53FA]/15 text-[#8F88FF]">
                                    <SparklesIcon
                                        className="size-5"
                                        aria-hidden="true"
                                    />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-[11px] font-bold tracking-[0.1em] text-[#808089] uppercase">
                                        Order summary
                                    </p>
                                    <h2 className="mt-1 font-heading text-lg font-semibold text-white">
                                        {plan.name}
                                    </h2>
                                    <p className="text-sm text-[#A1A1AA]">
                                        {plan.tagline}
                                    </p>
                                </div>
                            </div>

                            <div className="shrink-0 text-right">
                                <p className="font-heading text-2xl font-semibold text-white">
                                    ${plan.price}
                                </p>
                                <p className="text-xs text-[#808089]">
                                    per {plan.interval}
                                </p>
                            </div>
                        </div>

                        <ul className="mt-6 flex flex-col gap-3 border-t border-[#2E2E33] pt-6">
                            {plan.features.map((feature) => (
                                <li
                                    key={feature}
                                    className="flex items-center gap-3 text-sm text-[#D4D4D8]"
                                >
                                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#22C55E]/15 text-[#22C55E]">
                                        <CheckIcon
                                            className="size-3"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    {feature}
                                </li>
                            ))}
                        </ul>

                        <div className="mt-6 flex flex-col gap-3 border-t border-[#2E2E33] pt-6 text-sm">
                            <div className="flex items-center justify-between">
                                <span className="text-[#A1A1AA]">
                                    {plan.billingLabel}
                                </span>
                                <span className="text-[#D4D4D8]">
                                    ${plan.price.toFixed(2)}
                                </span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-[#A1A1AA]">Tax</span>
                                <span className="text-[#D4D4D8]">$0.00</span>
                            </div>
                            <div className="mt-1 flex items-center justify-between border-t border-[#2E2E33] pt-4">
                                <span className="font-medium text-white">
                                    Total due today
                                </span>
                                <span className="font-heading text-lg font-semibold text-white">
                                    ${plan.price.toFixed(2)}
                                </span>
                            </div>
                        </div>
                    </div>
                </aside>


                {/* Payment form */}
                <form onSubmit={handleSubmit} className="order-1 lg:order-2">
                    <div className="flex flex-col gap-6 rounded-2xl border border-white/[0.07] bg-[#141418] p-6 shadow-[0px_1px_2px_rgba(0,0,0,0.35),inset_0px_1px_0px_rgba(255,255,255,0.035)]">

                        <section className="flex flex-col gap-3">
                            <h2 className="font-heading text-base font-semibold text-white">
                                Payment method
                            </h2>

                            <div className="overflow-hidden rounded-xl border border-[#2E2E33]">
                                <div className="flex items-center gap-2 border-b border-[#2E2E33] bg-[#27272A]/50 px-4 py-3.5">
                                    <CreditCardIcon
                                        className="size-5 text-[#A1A1AA]"
                                        aria-hidden="true"
                                    />
                                    <span className="text-[15px] font-medium text-white">
                                        Card
                                    </span>
                                </div>

                                <div className="flex flex-col gap-4 bg-[#111114]/60 p-4">

                                    <div className="flex flex-col gap-4 p-4">
                                        <p className="min-h-[90px] text-base text-[#888891]">
                                            You&apos;ll be redirected to Stripe&apos;s secure checkout to complete
                                            your payment. Card details are never stored on Hireloop.
                                        </p>
                                    </div>

                                </div>
                            </div>
                        </section>


                        <Button
                            type="submit"
                            disabled={isRedirecting}
                            className="h-14 w-full rounded-xl border border-white/10 bg-[#5C53FA] text-base font-semibold text-white shadow-[inset_0px_3px_10px_0px_rgba(255,255,255,0.2)] transition-colors hover:bg-[#4941e6] disabled:cursor-not-allowed disabled:opacity-70"
                        >
                            {isRedirecting ? (
                                <Loader2Icon
                                    className="size-4 animate-spin"
                                    aria-hidden="true"
                                />
                            ) : (
                                <LockKeyholeIcon
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            )}
                            {isRedirecting
                                ? "Redirecting to Stripe…"
                                : `Pay $${plan.price.toFixed(2)}`}
                        </Button>

                        <p className="flex items-center justify-center gap-1.5 text-xs font-medium text-[#808089]">
                            Powered by{" "}
                            <span className="font-bold text-[#A1A1AA]">
                                Stripe
                            </span>
                            <span aria-hidden="true">·</span>
                            Secured with 256-bit SSL
                        </p>
                    </div>
                </form>
            </div>
        </main>
    )
}
