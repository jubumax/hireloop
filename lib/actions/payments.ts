const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

export type CheckoutVerification = {
    success?: boolean
    message?: string
}

export const checkoutVerify = async (
    sessionId: string
): Promise<CheckoutVerification> => {
    try {
        const response = await fetch(`${BASE_URL}/payments/checkout-verify`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ sessionId }),
        });

        if (!response.ok) {
            throw new Error(`Payment verification failed (${response.status}).`)
        }

        const result = (await response.json()) as CheckoutVerification;
        return result;

    } catch (error) {
        console.error('Error verifying checkout session:', error);
        throw error;
    }
};
