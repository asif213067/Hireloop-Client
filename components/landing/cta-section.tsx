import Image from "next/image"
import Link from "next/link"

import { Reveal } from "@/components/landing/reveal"

export function CtaSection() {
  return (
    <section
      aria-labelledby="cta-heading"
      className="relative overflow-hidden bg-background py-20 sm:py-28 lg:py-32"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_68%_58%_at_50%_18%,oklch(0.52_0.25_273/0.78),oklch(0.30_0.16_276/0.42)_48%,transparent_80%)]" />
        <Image
          src="/images/cta-bg.png"
          alt=""
          fill
          sizes="100vw"
          className="mx-auto object-cover object-top opacity-90 mix-blend-screen"
        />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background to-transparent" />
      </div>

      <div className="relative z-10 mx-auto max-w-2xl px-4 text-center sm:px-6">
        <Reveal>
          <h2
            id="cta-heading"
            className="text-3xl font-bold tracking-tight text-balance text-foreground sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]"
          >
            Your next role is
            <br />
            already looking for you
          </h2>
        </Reveal>

        <Reveal delay={0.08}>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Build a profile in three minutes. The matches start arriving
            tomorrow morning.
          </p>
        </Reveal>

        <Reveal delay={0.16}>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/signup"
              className="inline-flex h-11 items-center justify-center rounded-lg bg-white px-6 text-sm font-semibold text-black transition-colors outline-none hover:bg-white/90 focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              Create a free account
            </Link>
            <Link
              href="/checkout"
              className="inline-flex h-11 items-center justify-center rounded-lg border border-border bg-card/80 px-6 text-sm font-medium text-foreground backdrop-blur-sm transition-colors outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              View pricing
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
