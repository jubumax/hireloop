/* The three platform roles, matching lib/auth.ts. */
export type UserRole = "seeker" | "recruiter" | "admin"

/* A normalized user row for the admin Users Management table. */
export type ManagedUser = {
    id: string
    name: string
    email: string
    role: UserRole
    emailVerified: boolean
    banned: boolean
    createdAt: string
}
