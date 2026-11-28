import Link from "next/link"
import { ArrowRightIcon, SparklesIcon } from "lucide-react"
import { ObjectId } from "mongodb"

import { LatestJobCard } from "@/components/landing/latest-job-card"
import { Reveal } from "@/components/landing/reveal"
import { db } from "@/lib/auth"
import { fetchLatestPublicJobs } from "@/lib/public-jobs"
import { isRole } from "@/lib/roles"
import { getSession } from "@/lib/session"

type SeekerMatchInput = {
  headline: string
  skills: string[]
}

async function getSeekerMatchInput(): Promise<SeekerMatchInput> {
  const session = await getSession()
  if (!session?.user?.id) {
    return { headline: "", skills: [] }
  }

  const role = isRole(session.user.role) ? session.user.role : "seeker"
  if (role !== "seeker") {
    return { headline: "", skills: [] }
  }

  if (!ObjectId.isValid(session.user.id)) {
    return { headline: "", skills: [] }
  }

  const userDoc = await db.collection("user").findOne(
    { _id: new ObjectId(session.user.id) },
    { projection: { headline: 1, skills: 1 } }
  )

  const headline =
    typeof userDoc?.headline === "string" ? userDoc.headline.trim() : ""
  const skills = Array.isArray(userDoc?.skills)
    ? userDoc.skills.filter((s): s is string => typeof s === "string")
    : []

  return { headline, skills }
}

export function LatestJobsSkeleton() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-xl text-center">
        <div className="mx-auto h-6 w-36 animate-pulse rounded-full bg-card" />
        <div className="mx-auto mt-4 h-9 w-64 animate-pulse rounded-lg bg-card" />
        <div className="mx-auto mt-3 h-5 w-80 animate-pulse rounded-lg bg-card" />
      </div>
      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-60 animate-pulse rounded-2xl border border-border bg-card/70"
          />
        ))}
      </div>
    </section>
  )
}

export async function LatestJobsSection() {
  const { headline, skills } = await getSeekerMatchInput()
  const data = await fetchLatestPublicJobs({ headline, skills })

  const isPersonalized = Boolean(data?.personalized && headline)
  const sectionTitle = isPersonalized
    ? "Jobs Picked for You"
    : "Latest Opportunities"
  const eyebrowText = isPersonalized ? "Personalized Matches" : "Open Roles"
  const subtitleText = isPersonalized
    ? `Curated openings matching your ${headline} background.`
    : "Explore the newest roles from verified companies hiring right now."

  return (
    <section
      aria-labelledby="latest-jobs-heading"
      className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20"
    >
      <Reveal className="mx-auto max-w-2xl text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/60 px-3 py-1 font-mono text-xs tracking-wider text-muted-foreground uppercase">
          <SparklesIcon aria-hidden className="size-3.5 text-highlight" />
          <span>{eyebrowText}</span>
        </div>

        <h2
          id="latest-jobs-heading"
          className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
        >
          {sectionTitle}
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
          {subtitleText}
        </p>
      </Reveal>

      {data === null ? (
        <div className="mt-10 rounded-2xl border border-border bg-card p-8 text-center">
          <p className="text-sm text-muted-foreground">
            Jobs are temporarily unavailable. Please try again in a moment.
          </p>
        </div>
      ) : data.jobs.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-border bg-card p-8 text-center">
          <p className="text-sm text-muted-foreground">
            No open positions right now. Check back soon for new listings.
          </p>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.jobs.map((job, index) => (
            <Reveal key={job.id} delay={index * 0.05} className="h-full">
              <LatestJobCard job={job} />
            </Reveal>
          ))}
        </div>
      )}

      <div className="mt-10 flex justify-center">
        <Link
          href="/jobs"
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-border bg-card px-6 text-sm font-semibold text-foreground transition-colors outline-none hover:border-primary/40 hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          View All Jobs
          <ArrowRightIcon aria-hidden className="size-4" />
        </Link>
      </div>
    </section>
  )
}
