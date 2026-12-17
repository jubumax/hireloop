import { betterAuth } from "better-auth"
import { MongoClient } from "mongodb"
import { mongodbAdapter } from "@better-auth/mongo-adapter"
import { admin } from "better-auth/plugins"

import dns from "node:dns"

// Same workaround as hireloop-server: the local resolver cannot resolve
// MongoDB's SRV record, which makes every auth DB call fail with a 500.
dns.setServers(["8.8.8.8", "8.8.4.4"])

const client = new MongoClient(process.env.BETTER_AUTH_DB_URI as string)
const db = client.db("hireloopdb")

export const auth = betterAuth({
  emailAndPassword: {
    enabled: true,
  },

  /* Stored on the user document by the profile-image upload flow.
     Better Auth only returns fields declared here in the session user. */
  user: {
    additionalFields: {
      imageUrl: {
        type: "string",
        required: false,
        // Allow the signed-in user (or a server action they call) to save it.
        input: true,
      },
    },
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },

  plugins: [
    // The admin plugin owns the `role` field (input: false), so sign-up cannot
    // send it. New accounts start as "seeker"; recruiters pick their role
    // right after sign-up through lib/actions/signup.ts.
    admin({ defaultRole: "seeker" }),
  ],

  database: mongodbAdapter(db, {
    client,
  }),
})
