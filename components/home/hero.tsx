import Image from "next/image"
import Link from "next/link"

import globePng from "@/app/images/globe.png"

import {
  BarChart3Icon,
  BriefcaseIcon,
  SearchIcon,
  SparklesIcon,
  StarIcon,
  UserSearchIcon,
} from "lucide-react"

export const trendingSkills = [
  "Product Designer",
  "AI Engineering",
  "Dev-ops Engineer",
] as const

export const heroStats = [
  { value: "50K", label: "Active Jobs", icon: BriefcaseIcon },
  { value: "12K", label: "Companies", icon: BarChart3Icon },
  { value: "2M", label: "Job Seekers", icon: UserSearchIcon },
  { value: "97%", label: "Satisfaction Rate", icon: StarIcon },
] as const

function PsstLine() {
  return (
    <span
      aria-hidden="true"
      className="hidden h-px w-16 bg-linear-to-r from-[#8f88ff]/70 to-transparent sm:block"
    />
  )
}

/** Eyebrow pill — dashed accent + gradient pill, Space Mono uppercase */
function HeroBadge() {
  return (
    <div className="flex items-center justify-center gap-3 sm:gap-6">
      <PsstLine />
      <p className="flex items-center gap-4 rounded-3xl border border-black/30 bg-linear-to-r from-[#474747] to-[#010102] px-6 py-3 font-eyebrow text-base uppercase leading-6 text-white shadow-[inset_0px_0px_6px_6px_rgba(0,0,0,0.1)]">
        <SparklesIcon className="size-6 shrink-0" aria-hidden="true" />
        50,000+ new jobs this month
      </p>
      <PsstLine />
    </div>
  )
}

function HeroTitle() {
  return (
    <div className="flex flex-col items-center gap-4 self-stretch">
      <h1 className="text-center font-heading text-4xl font-bold tracking-[-0.02em] text-white sm:text-5xl lg:text-[56px] lg:leading-[64px]">
        Find Your Dream Job Today
      </h1>
      <p className="max-w-prose text-center font-heading text-lg leading-7 text-white/70 sm:text-xl sm:leading-8">
        HireLoop connects top talent with world-class companies. Browse
        thousands of curated opportunities and land your next role — faster.
      </p>
    </div>
  )
}

function SearchBar() {
  return (
    <form
      action="/jobs"
      className="flex flex-col gap-3 rounded-2xl border border-white/20 bg-[#101010] p-2 pl-6 md:flex-row md:items-center md:gap-6"
      role="search"
    >
      <label className="flex grow items-center gap-2">
        <span className="sr-only">Job title, skill or company</span>
        <SearchIcon className="size-6 shrink-0 text-white" aria-hidden="true" />
        <input
          name="q"
          placeholder="Job title, skill or company"
          className="w-full grow bg-transparent text-base leading-[27px] text-white placeholder:text-white/80 focus:outline-none"
        />
      </label>
      <span
        aria-hidden="true"
        className="hidden w-px self-stretch md:block"
        style={{ backgroundColor: "rgb(255 255 255 / 0.2)" }}
      />
      <label className="flex grow items-center gap-2">
        <span className="sr-only">Location or Remote</span>
        <svg
          className="size-6 shrink-0 text-white"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="M12 2C7.13 2 3 6.03 3 11c0 4.97 4 8.35 8.07 10.76.29.16.6.24.93.24s.64-.08.93-.24C17.2 19.35 21 15.97 21 11c0-4.97-4.13-9-9-9Z" />
          <circle cx="12" cy="10.5" r="2.5" />
        </svg>
        <input
          name="location"
          placeholder="Location or Remote"
          className="w-full grow bg-transparent text-base leading-[27px] text-white placeholder:text-white/80 focus:outline-none"
        />
      </label>
      <button
        type="submit"
        className="flex shrink-0 items-center justify-center gap-[10px] rounded-xl bg-[#5C53FE] p-3 text-white transition-colors hover:bg-[#4941E6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8F88FF] md:size-12"
      >
        <SearchIcon className="size-6 shrink-0" aria-hidden="true" />
        <span className="md:hidden">Search jobs</span>
      </button>
    </form>
  )
}

function TrendingRow() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <p className="text-center font-heading text-base leading-[21px] text-white/70">
        Trending Position
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {trendingSkills.map((skill) => (
          <Link
            key={skill}
            href="/jobs"
            className="rounded-3xl border border-white/10 bg-[#1A1A1B] px-3 py-[6px] text-center font-heading text-sm leading-[21px] text-white transition-colors hover:border-white/25 hover:bg-[#232327]"
          >
            {skill}
          </Link>
        ))}
      </div>
    </div>
  )
}

function LiveStats() {
  return (
    <section aria-labelledby="hero-stats-heading" className="relative z-10 px-6 pb-28 md:pb-36">
      <div className="mx-auto w-full max-w-[82.5rem]">
        <h2
          id="hero-stats-heading"
          className="mx-auto max-w-[37.5rem] text-center text-2xl font-medium font-heading leading-8 text-white/70 sm:text-3xl lg:text-[40px] lg:leading-[52px]"
        >
          Assisting over 15,000 job seekers find their dream positions.
        </h2>
        <ul className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {heroStats.map((stat) => (
            <li key={stat.label}>
              <div className="flex grow flex-col items-start gap-18 rounded-2xl border border-white/10 bg-linear-to-br from-[#010102] to-[#313131] p-6 box-border">
                <span className="flex size-6 items-center justify-center">
                  <stat.icon className="size-6 text-white" aria-hidden="true" />
                </span>
                <div className="flex flex-col items-start gap-4">
                  <p className="font-stat text-4xl font-semibold leading-none tracking-[-0.02em] text-white sm:text-5xl lg:text-[56px] lg:leading-[64px]">
                    {stat.value}
                  </p>
                  <p className="font-heading text-lg leading-[30px] text-white">
                    {stat.label}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function GlobeBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 z-0 flex justify-center"
    >
      <Image
        src={globePng}
        alt=""
        width={1440}
        height={1882}
        sizes="(min-width: 1440px) 1440px, 100vw"
        className="w-full max-w-[1440px] object-cover object-bottom"
        priority
      />
    </div>
  )
}

function Starfield() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[520px]"
      style={{
        backgroundImage:
          "radial-gradient(circle, rgb(143 136 255 / 0.45) 1px, transparent 1.5px)",
        backgroundSize: "120px 110px",
        maskImage:
          "radial-gradient(ellipse 75% 90% at 50% 0%, black 30%, transparent 100%)",
      }}
    />
  )
}

export function Hero() {
  return (
    <div className="relative isolate overflow-hidden bg-[#0b0b0c]">
      <Starfield />
      <GlobeBackdrop />
      <section className="relative z-10 pt-16 pb-16 md:pt-24">
        <div className="mx-auto flex max-w-[49rem] flex-col items-center gap-8 px-6 md:gap-10">
          <HeroBadge />
          <HeroTitle />
          <SearchBar />
          <TrendingRow />
        </div>
      </section>
      <LiveStats />
    </div>
  )
}
