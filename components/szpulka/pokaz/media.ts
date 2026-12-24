"use client"

import { useSyncExternalStore } from "react"

/** Czy zapytanie CSS pasuje. Na serwerze: false. */
export function useMedia(zapytanie: string) {
  return useSyncExternalStore(
    (f) => {
      const m = window.matchMedia(zapytanie)
      m.addEventListener("change", f)
      return () => m.removeEventListener("change", f)
    },
    () => window.matchMedia(zapytanie).matches,
    () => false,
  )
}
