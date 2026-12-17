import { getJobTypeLabel } from "@/lib/constants/jobs"
import { formatCompensation } from "@/lib/format"
import { isRemoteJob } from "@/lib/jobs-filters"
import type { JobRow } from "@/lib/types/jobs"

import { cn } from "cn"

/* Long-form content card: description, responsibilities and requirements. */
export function JobContent({ job }: { job: JobRow }) {
    const remote = isRemoteJob(job)
    const responsibilities = toList(job.responsibilities)
    const requirements = toList(job.requirements)

    const role = `${getJobTypeLabel(job.jobType)} ${job.title}`
    const summary = [
        `${job.company} is hiring a ${role}${job.category ? ` in ${job.category}` : ""}.`,
        remote
            ? "This is a remote position."
            : job.location
              ? `This position is based in ${job.location}.`
              : "",
        job.minSalary || job.maxSalary
            ? `The role offers ${formatCompensation(job.minSalary, job.maxSalary, job.frequency)}.`
            : "",
    ]
        .filter(Boolean)
        .join(" ")

    return (
        <section className="flex flex-col gap-6 rounded-xl border border-white/[0.07] bg-[#141418] p-8 shadow-[0px_1px_2px_rgba(0,0,0,0.35),inset_0px_1px_0px_rgba(255,255,255,0.035)]">
            <ContentSection title="Job Description">
                <p className="text-[13px] leading-5 tracking-[-0.005em] text-[#A0A0AB]">
                    {summary}
                </p>
            </ContentSection>

            {responsibilities.length > 0 && (
                <ContentSection title="Responsibilities" separated>
                    <BulletList items={responsibilities} />
                </ContentSection>
            )}

            {requirements.length > 0 && (
                <ContentSection title="Requirements" separated>
                    <BulletList items={requirements} />
                </ContentSection>
            )}
        </section>
    )
}

function ContentSection({
    title,
    separated = false,
    children,
}: {
    title: string
    separated?: boolean
    children: React.ReactNode
}) {
    return (
        <section
            className={cn(
                "flex flex-col gap-6",
                separated && "border-t border-white/[0.07] pt-6"
            )}
        >
            <h2 className="text-[22px] font-semibold leading-7 tracking-[-0.02em] text-[#EDEDEF]">
                {title}
            </h2>
            {children}
        </section>
    )
}

function BulletList({ items }: { items: string[] }) {
    return (
        <ul className="flex flex-col gap-3">
            {items.map((item) => (
                <li key={item} className="flex gap-6">
                    <span
                        aria-hidden="true"
                        className="mt-2 size-1.5 shrink-0 rounded-full bg-white"
                    />
                    <span className="text-[13px] leading-5 tracking-[-0.005em] text-[#A0A0AB]">
                        {item}
                    </span>
                </li>
            ))}
        </ul>
    )
}

/* Splits the free-text form fields into display bullets. */
function toList(text?: string) {
    return (text ?? "")
        .split(/\r?\n/)
        .map((line) => line.replace(/^\s*[•\-*]\s*/, "").trim())
        .filter(Boolean)
}
