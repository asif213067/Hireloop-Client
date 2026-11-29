export function PublicPageLoading() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-10 sm:px-6">
      <div className="h-10 w-64 animate-pulse rounded-xl bg-card" />
      <div className="h-5 w-96 max-w-full animate-pulse rounded-lg bg-card/80" />
      <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-48 animate-pulse rounded-2xl border border-border bg-card/70"
          />
        ))}
      </div>
    </div>
  )
}

export function JobsListLoading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <div className="space-y-2">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-card" />
        <div className="h-4 w-80 max-w-full animate-pulse rounded-lg bg-card/70" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[17rem_1fr]">
        <div className="hidden h-96 animate-pulse rounded-2xl border border-border bg-card/70 lg:block" />
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-32 animate-pulse rounded-xl border border-border bg-card/70"
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export function JobDetailLoading() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-4 px-4 py-8 sm:px-6">
      <div className="h-6 w-32 animate-pulse rounded-md bg-card" />
      <div className="h-28 animate-pulse rounded-2xl border border-border bg-card/70" />
      <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-24 animate-pulse rounded-xl border border-border bg-card/70"
              />
            ))}
          </div>
          <div className="h-80 animate-pulse rounded-2xl border border-border bg-card/70" />
        </div>
        <div className="space-y-4">
          <div className="h-64 animate-pulse rounded-2xl border border-border bg-card/70" />
          <div className="h-56 animate-pulse rounded-2xl border border-border bg-card/70" />
        </div>
      </div>
    </div>
  )
}

export function ProfileDetailLoading() {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-4 px-4 py-8 sm:px-6">
      <div className="h-6 w-36 animate-pulse rounded-md bg-card" />
      <div className="h-40 animate-pulse rounded-2xl border border-border bg-card/70" />
      <div className="h-36 animate-pulse rounded-2xl border border-border bg-card/70" />
      <div className="h-52 animate-pulse rounded-2xl border border-border bg-card/70" />
    </div>
  )
}

export function DashboardPageLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-card" />
        <div className="h-4 w-80 max-w-full animate-pulse rounded-lg bg-card/70" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-32 animate-pulse rounded-xl border border-border bg-card/70"
          />
        ))}
      </div>

      <div className="h-80 animate-pulse rounded-xl border border-border bg-card/70" />
    </div>
  )
}
