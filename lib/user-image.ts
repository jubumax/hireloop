/* The upload flow will store the picture URL on the user document as
   `imageUrl`. Social sign-in (Google) fills Better Auth's built-in `image`
   field instead, so both are accepted here. */

export type UserImageSource = {
    image?: string | null
    imageUrl?: string | null
}

export function getUserImageUrl(user?: UserImageSource | null): string | null {
    const url = user?.imageUrl?.trim() || user?.image?.trim()
    return url || null
}
