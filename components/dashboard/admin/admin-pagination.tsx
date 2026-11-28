"use client"

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import type { AdminPaginationMeta } from "@/lib/admin-api"
import { cn } from "@/lib/utils"

type AdminPaginationProps = {
  pagination: AdminPaginationMeta
  onPageChange: (nextPage: number) => void
  disabled?: boolean
}

function getVisiblePages(current: number, total: number): Array<number | "..."> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }

  const pages: Array<number | "..."> = [1]
  if (current > 3) pages.push("...")

  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)
  for (let p = start; p <= end; p++) {
    pages.push(p)
  }

  if (current < total - 2) pages.push("...")
  pages.push(total)
  return pages
}

export function AdminPagination({
  pagination,
  onPageChange,
  disabled = false,
}: AdminPaginationProps) {
  const { page, pageSize, totalItems, totalPages } = pagination
  if (totalItems === 0) return null

  const startItem = (page - 1) * pageSize + 1
  const endItem = Math.min(page * pageSize, totalItems)
  const pages = getVisiblePages(page, totalPages)

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-border/70 px-5 py-3.5 sm:flex-row">
      <p className="text-xs text-muted-foreground">
        Showing{" "}
        <span className="font-medium text-foreground">{startItem}</span>–
        <span className="font-medium text-foreground">{endItem}</span> of{" "}
        <span className="font-medium text-foreground">{totalItems}</span>
      </p>

      <nav
        aria-label="Pagination"
        className="flex flex-wrap items-center gap-1.5"
      >
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="h-8 rounded-lg border-border bg-background/60 px-2.5 text-xs"
        >
          <ChevronLeftIcon aria-hidden className="mr-1 size-3.5" />
          Previous
        </Button>

        <div className="flex items-center gap-1">
          {pages.map((entry, idx) =>
            entry === "..." ? (
              <span
                key={`ellipsis-${idx}`}
                className="px-1.5 text-xs text-muted-foreground"
              >
                ...
              </span>
            ) : (
              <button
                key={entry}
                type="button"
                disabled={disabled || entry === page}
                onClick={() => onPageChange(entry)}
                aria-current={entry === page ? "page" : undefined}
                className={cn(
                  "inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-xs font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-default",
                  entry === page
                    ? "bg-white text-black font-semibold"
                    : "border border-border bg-background/60 text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
              >
                {entry}
              </button>
            )
          )}
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="h-8 rounded-lg border-border bg-background/60 px-2.5 text-xs"
        >
          Next
          <ChevronRightIcon aria-hidden className="ml-1 size-3.5" />
        </Button>
      </nav>
    </div>
  )
}
