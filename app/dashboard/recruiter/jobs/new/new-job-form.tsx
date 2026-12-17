"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

import { GlobeIcon, MapPinIcon } from "lucide-react"

import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"

import { DashboardPage } from "@/components/dashboard/page-shell"
import { PageHeader } from "@/components/dashboard/page-header"
import { PrimaryButton } from "@/components/dashboard/primary-button"
import {
    FormField,
    FormInput,
    FormSection,
    FormSelect,
    FormTextarea
}
    from "@/components/dashboard/form"
import { JobTypePicker } from "@/components/jobs/job-type-picker"

import { CATEGORIES, FREQUENCIES } from "@/lib/constants/jobs"
import { createJob } from "@/lib/actions/jobs"
import { toast } from "@/components/ui/toast"
import { useSession } from "@/lib/auth-client"

/* Kept for backwards compatibility — the shared types now live in lib/types/jobs */
export type { JobFormData, JobStatus, JobType } from "@/lib/types/jobs"

export function NewJobForm({ userId }: { userId: string }) {
    const router = useRouter()
    const [isSubmitting, setIsSubmitting] = useState(false)
    const { data: session } = useSession()

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        if (isSubmitting) return

        setIsSubmitting(true)

        const raw = Object.fromEntries(new FormData(event.currentTarget))

        // coerce the form strings into what the API expects
        const jobData = {
            ...raw,
            isRemote: raw.isRemote === "on",
            recruiterId: session?.user.id ?? "",
            // companyId: session?.user.companyId ?? "",
            minSalary: Number(raw.minSalary) || 0,
            maxSalary: Number(raw.maxSalary) || 0,
            applicants: 0,
            status: "active",
            postedBy: userId,
        }

        try {
            const result = await createJob(jobData)

            if (result.ok) {
                toast.add({
                    title: "Job created",
                    description: "The job has been successfully created",
                })

                router.push("/dashboard/recruiter/jobs")
                return
            }

            if (result.code === "JOB_LIMIT_REACHED") {
                toast.add({
                    title: "Job post limit reached",
                    description: result.message,
                    type: "error",
                })

                router.push("/payment?plan=recruiter")
                return
            }

            toast.add({
                title: "Could not create job",
                description: result.message,
                type: "error",
            })
        } catch (error) {
            toast.add({
                title: "Could not create job",
                description:
                    error instanceof Error
                        ? error.message
                        : "Something went wrong. Please try again.",
                type: "error",
            })
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <DashboardPage className="min-h-svh">
            <form onSubmit={handleSubmit} className="flex w-full flex-col gap-6">
                <PageHeader
                    separator
                    breadcrumb={[
                        { label: "Manage Jobs", href: "/dashboard/recruiter/jobs" },
                        { label: "Create New Listing" },
                    ]}
                />

                {/* Title */}
                <div className="flex flex-col gap-2">
                    <h1 className="text-[32px] font-medium leading-[42px] tracking-[-0.02em] text-white">
                        Post a New Job
                    </h1>
                    <p className="text-[13px] leading-5 text-[#A0A0AB]">
                        Fill in the position specifications to attract qualified talent
                        across our network.
                    </p>
                </div>

                {/* 1. Basic Information */}
                <FormSection title="1. Basic Information">
                    <FormField label="Job Title *" name="title">
                        <FormInput
                            id="title"
                            name="title"
                            required
                            placeholder="Frontend Developer"
                        />
                    </FormField>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <FormField label="Company Name *" name="company">
                            <FormInput
                                id="company"
                                name="company"
                                required
                                placeholder="HirePulse Network"
                                className="pl-10"
                            />
                        </FormField>

                        <FormField label="Job Category *" name="category">
                            <FormSelect
                                name="category"
                                defaultValue="Engineering & Tech"
                                options={CATEGORIES}
                            />
                        </FormField>
                    </div>

                    <FormField label="Job Type *" name="jobType">
                        <JobTypePicker />
                    </FormField>
                </FormSection>

                {/* 2. Location, Compensation & Timeline */}
                <FormSection title="2. Location, Compensation & Timeline">
                    {/* Remote toggle */}
                    <div className="flex items-center justify-between gap-4 rounded-xl border border-[#232327] bg-[#1E1E21] p-3">
                        <div className="flex items-center gap-3">
                            <span
                                aria-hidden="true"
                                className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#232327]"
                            >
                                <GlobeIcon className="size-4 text-white" />
                            </span>
                            <div>
                                <Label
                                    htmlFor="isRemote"
                                    className="text-sm font-medium text-white"
                                >
                                    Remote Work Allowed
                                </Label>
                                <p className="text-[13px] leading-5 text-[#A0A0AB]">
                                    Enable worldwide or distributed candidate applications
                                </p>
                            </div>
                        </div>
                        <Switch id="isRemote" name="isRemote" uncheckedValue="off" />
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <FormField label="Job Location *" name="location">
                            <div className="relative">
                                <MapPinIcon
                                    aria-hidden="true"
                                    className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[#5A5A60]"
                                />
                                <FormInput
                                    id="location"
                                    name="location"
                                    placeholder="New York, USA"
                                    className="pl-10"
                                />
                            </div>
                        </FormField>

                        <FormField label="Application Deadline" name="deadline">
                            <FormInput
                                id="deadline"
                                name="deadline"
                                type="date"
                                className="[color-scheme:dark]"
                            />
                        </FormField>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <FormField label="Min Salary / Rate" name="minSalary">
                            <FormInput
                                id="minSalary"
                                name="minSalary"
                                type="number"
                                min="0"
                                placeholder="25"
                            />
                        </FormField>

                        <FormField label="Max Salary / Rate" name="maxSalary">
                            <FormInput
                                id="maxSalary"
                                name="maxSalary"
                                type="number"
                                min="0"
                                placeholder="40"
                            />
                        </FormField>

                        <FormField label="Frequency" name="frequency">
                            <FormSelect
                                name="frequency"
                                defaultValue="per hour"
                                options={FREQUENCIES}
                            />
                        </FormField>
                    </div>
                </FormSection>

                {/* 3. Responsibilities & Requirements */}
                <FormSection title="3. Responsibilities & Requirements">
                    <FormField label="Key Responsibilities" name="responsibilities">
                        <FormTextarea
                            id="responsibilities"
                            name="responsibilities"
                            placeholder="Showcase your commitment to delivering exceptional user interfaces and digital experiences…"
                        />
                    </FormField>

                    <FormField
                        label="Qualifications & Requirements"
                        name="requirements"
                    >
                        <FormTextarea
                            id="requirements"
                            name="requirements"
                            placeholder={"• 3+ years of experience with React, TypeScript…"}
                        />
                    </FormField>
                </FormSection>

                <section>
                    <PrimaryButton
                        type="submit"
                        disabled={isSubmitting}
                        className="h-11 px-6 shadow-[0px_4px_6px_-4px_rgba(92,83,254,0.25),0px_10px_15px_-3px_rgba(92,83,254,0.25)] disabled:cursor-not-allowed disabled:opacity-70"
                    >
                        {isSubmitting ? "Publishing…" : "Publish Job"}
                    </PrimaryButton>
                </section>
            </form>
        </DashboardPage>

    )
}
