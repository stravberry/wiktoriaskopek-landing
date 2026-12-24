"use client"

import { useSyncExternalStore } from "react"
import type { Zastosowanie } from "./ustawienia"

// Wybór zakładki z sekcji 2 (część B ustawia) widoczny w formularzu (część C czyta). Żyje do odświeżenia strony.
let wybor: Zastosowanie | null = null
const sluchacze = new Set<() => void>()

export function ustawWybor(id: Zastosowanie) {
  if (id === wybor) return
  wybor = id
  sluchacze.forEach((f) => f())
}

const subskrybuj = (f: () => void) => {
  sluchacze.add(f)
  return () => void sluchacze.delete(f)
}

/** null = nic jeszcze nie wybrano. */
export const useWybor = () => useSyncExternalStore(subskrybuj, () => wybor, () => null)
