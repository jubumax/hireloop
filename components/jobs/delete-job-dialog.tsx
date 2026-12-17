"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

import { Trash2Icon } from "lucide-react"

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogMedia,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"

import { deleteJob } from "@/lib/actions/jobs"
import type { JobRow } from "@/lib/types/jobs"

export function DeleteJobDialog({ job }: { job: JobRow }) {
    const [open, setOpen] = useState(false)

    const router = useRouter()

    const handleDelete = async () => {
        try {
            const result = await deleteJob(job._id)

            if (!result.ok) {
                toast.add({
                    title: "Could not delete job",
                    description: result.message,
                    type: "error",
                })
                return
            }

            setOpen(false)
            toast.add({
                title: "Job deleted",
                description: "The job has been permanently deleted",
            })
            router.refresh()
        } catch (error) {
            toast.add({
                title: "Could not delete job",
                description:
                    error instanceof Error
                        ? error.message
                        : "Something went wrong. Please try again.",
                type: "error",
            })
        }
    }

    return (
        <AlertDialog open={open} onOpenChange={setOpen}>
            <AlertDialogTrigger
                render={<Button variant="destructive"><Trash2Icon /></Button>}
            />
            <AlertDialogContent size="sm">
                <AlertDialogHeader>
                    <AlertDialogMedia className="bg-destructive/10 text-destructive dark:bg-destructive/20 dark:text-destructive">
                        <Trash2Icon />
                    </AlertDialogMedia>
                    <AlertDialogTitle>Delete Job?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This will permanently delete {job.title}. This action cannot be undone.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel variant="outline">Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} variant="destructive">Delete</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}
