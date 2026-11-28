import {
  BookmarkIcon,
  ChartColumnBigIcon,
  ChartLineIcon,
  FileUserIcon,
  HexagonIcon,
  MousePointerClickIcon,
  SearchIcon,
  TrendingUpIcon,
  type LucideIcon,
} from "lucide-react"

import { Reveal } from "@/components/landing/reveal"

type FeatureItem = {
  title: string
  description: string
  icon: LucideIcon
}

const FEATURES: FeatureItem[] = [
  {
    title: "Smart Search",
    description: "Find your ideal job with advanced filters.",
    icon: SearchIcon,
  },
  {
    title: "Salary Insights",
    description: "Get real salary data to negotiate confidently.",
    icon: ChartLineIcon,
  },
  {
    title: "Top Companies",
    description: "Apply to vetted companies that are hiring.",
    icon: ChartColumnBigIcon,
  },
  {
    title: "Saved Jobs",
    description: "Manage apps & favorites on your dashboard.",
    icon: BookmarkIcon,
  },
  {
    title: "One-Click Apply",
    description: "Simplify your job applications for an easier process!",
    icon: MousePointerClickIcon,
  },
  {
    title: "Resume Builder",
    description: "Create professional resumes with modern templates.",
    icon: FileUserIcon,
  },
  {
    title: "Skill-Based Matching",
    description: "Discover jobs that match your skills and experience.",
    icon: HexagonIcon,
  },
  {
    title: "Career Growth Resources",
    description: "Boost your career with quick interview tips.",
    icon: TrendingUpIcon,
  },
]

export function FeaturesSection() {
  return (
    <section
      aria-labelledby="features-heading"
      className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20"
    >
      <Reveal className="mx-auto max-w-xl text-center">
        <div className="inline-flex items-center gap-3 font-mono text-xs tracking-[0.2em] text-muted-foreground uppercase">
          <span
            aria-hidden
            className="size-1.5 rounded-[2px] bg-primary"
          />
          <span>Features Job</span>
          <span
            aria-hidden
            className="size-1.5 rounded-[2px] bg-primary"
          />
        </div>

        <h2
          id="features-heading"
          className="mt-4 text-3xl font-bold tracking-tight text-balance text-foreground sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]"
        >
          Everything you need
          <br />
          to succeed
        </h2>
      </Reveal>

      <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((feature, index) => {
          const Icon = feature.icon
          return (
            <Reveal
              key={feature.title}
              delay={index * 0.04}
              className="flex items-start gap-4"
            >
              <div
                aria-hidden
                className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-border bg-card shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)]"
              >
                <Icon className="size-5 text-primary/90" strokeWidth={1.75} />
              </div>

              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-foreground sm:text-base">
                  {feature.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  {feature.description}
                </p>
              </div>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}
