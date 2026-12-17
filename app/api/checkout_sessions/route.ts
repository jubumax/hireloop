import { NextResponse } from 'next/server'
import { headers } from 'next/headers'

import type Stripe from 'stripe'

import { stripe } from '@/lib/stripe'
import { getSession } from '@/lib/core/server'
import { getPlan, isPlanId, planForRole } from '@/lib/plans'

export async function POST(request: Request) {

    const userSession = await getSession()
    const userId = userSession?.user?.id

    if (!userId) {
        return NextResponse.json(
            { error: 'Please sign in to continue to checkout.' },
            { status: 401 }
        )
    }

    /* The client sends the plan it is checking out; fall back to the role. */
    let requestedPlan: unknown

    try {
        requestedPlan = (await request.json())?.plan
    } catch {
        requestedPlan = undefined
    }

    const rolePlan = planForRole(userSession?.user?.role)

    if (isPlanId(requestedPlan) && requestedPlan !== rolePlan) {
        return NextResponse.json(
            { error: 'That plan is not available for your account.' },
            { status: 403 }
        )
    }

    const plan = getPlan(isPlanId(requestedPlan) ? requestedPlan : rolePlan)

    try {
        const headersList = await headers()
        const origin =
            headersList.get('origin') ??
            process.env.BETTER_AUTH_URL ??
            new URL(request.url).origin

        // Create Checkout Sessions from body params.
        const params: Stripe.Checkout.SessionCreateParams = {
            line_items: [
                {
                    // The exact Price ID of the plan being purchased.
                    price: plan.priceId,
                    quantity: 1,
                },
            ],
            mode: plan.mode,
            customer_email: userSession?.user?.email,             // To get the user email & to avoid the user to enter the email again in the checkout page.
            metadata: {
                userId,                                             // To get the user id in the webhook to update the user role to premium.
                plan: plan.id,
            },
            success_url: `${origin}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${origin}/payment?plan=${plan.id}&canceled=true`,
            // Provide a name (for example, hosted_web_0001) to label this Checkout integration and measure its conversion independently
            integration_identifier: 'hireloop_web_001',
        }

        /* Recurring plans carry the metadata onto every generated invoice too. */
        if (plan.mode === 'subscription') {
            params.subscription_data = {
                metadata: {
                    userId,
                    plan: plan.id,
                },
            }
        }

        const session = await stripe.checkout.sessions.create(params)

        if (!session.url) {
            return NextResponse.json(
                { error: 'Stripe did not return a checkout URL.' },
                { status: 500 }
            )
        }

        return NextResponse.json({ url: session.url })
    } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        return NextResponse.json(
            { error: error.message },
            { status: 500 }
        )
    }
}
