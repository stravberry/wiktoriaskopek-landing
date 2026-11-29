"use client"
// Pasek postępu z kotkiem na stronie głównej montowany dopiero przy pierwszym przewinięciu (na samej górze kotek i tak
// jest ukryty). Pomiar 29.11 (Lighthouse mobile, ten sam build): montaż przy starcie dokładał ok. 150 ms TBT.
import dynamic from "next/dynamic"
import { useEffect, useState } from "react"

const ScrollProgress = dynamic(() => import("@/components/mf/motion").then((m) => m.ScrollProgress), { ssr: false })

export function LazyScrollProgress() {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const go = () => setOn(true)
    if (window.scrollY > 0) { window.setTimeout(go, 0); return }
    window.addEventListener("scroll", go, { once: true, passive: true })
    return () => window.removeEventListener("scroll", go)
  }, [])
  return on ? <ScrollProgress /> : null
}
