import { createAuthClient } from "better-auth/react"
import { adminClient, inferAdditionalFields } from "better-auth/client/plugins"

import type { auth } from "./auth"

// ONE shared client instance. Important: useSession() must come from the
// same instance as signIn/signUp/signOut — each createAuthClient() keeps its
// own session atom, and only actions from the same instance notify it
// (otherwise the UI won't re-render after sign-out).
//
// The admin plugin supplies the `role`, `banned`, and ban fields on the user,
// so they are fully typed here without inferAdditionalFields.
export const authClient = createAuthClient({
  /** The base URL of the server (optional if you're using the same domain) */

  baseURL: process.env.BETTER_AUTH_URL,
  // `inferAdditionalFields` types custom user fields (e.g. `imageUrl`) so
  // sign-up/session data is checked against lib/auth.ts.
  plugins: [adminClient(), inferAdditionalFields<typeof auth>()],
})

export const { signIn, signUp, signOut, useSession } = authClient
