"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"

import { authClient } from "@/lib/auth-client"
import { CACHE_TIMES } from "@/lib/query-config"

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: CACHE_TIMES.DASHBOARD_LISTS,
        gcTime: 10 * 60 * 1000,
        retry: 1,
        refetchOnWindowFocus: true,
      },
    },
  })
}

export function QueryProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(makeQueryClient)
  const { data: session, isPending } = authClient.useSession()
  const currentUserId = session?.user?.id ?? null
  const previousUserIdRef = useRef<string | null | undefined>(undefined)

  useEffect(() => {
    if (isPending) return

    const previousUserId = previousUserIdRef.current
    if (previousUserId !== undefined && previousUserId !== currentUserId) {
      queryClient.clear()
    }
    previousUserIdRef.current = currentUserId
  }, [currentUserId, isPending, queryClient])

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}
