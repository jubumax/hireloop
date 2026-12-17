"use client"

import { useState } from "react"

import { CheckIcon, CopyIcon } from "lucide-react"

import { toast } from "@/components/ui/toast"
import { cn } from "cn"

/* Reusable copy control for IDs shown on the payment success receipt. */
export function CopyButton({
    value,
    label,
    className,
}: {
    value: string
    label: string
    className?: string
}) {
    const [copied, setCopied] = useState(false)

    async function handleCopy() {
        try {
            await navigator.clipboard.writeText(value)
            setCopied(true)
            toast.add({
                title: "Copied",
                description: `${label} copied to clipboard.`,
                type: "success",
            })
        } catch {
            toast.add({
                title: "Couldn't copy",
                description: "Select the value and copy it manually.",
                type: "error",
            })
        }
    }

    return (
        <button
            type="button"
            onClick={handleCopy}
            aria-label={`Copy ${label}`}
            className={cn(
                "flex size-7 shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/5 text-[#A1A1AA] transition-colors hover:bg-white/10 hover:text-white",
                className
            )}
        >
            {copied ? (
                <CheckIcon className="size-3.5 text-[#22C55E]" aria-hidden="true" />
            ) : (
                <CopyIcon className="size-3.5" aria-hidden="true" />
            )}
        </button>
    )
}
