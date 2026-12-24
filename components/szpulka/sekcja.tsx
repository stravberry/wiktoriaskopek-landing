import type { ReactNode } from "react"

/** Wspólna oprawa sekcji: scena (tło i kolory), kotwica i nagłówek h2. `pelna` = treść od krawędzi do krawędzi. */
export function Sekcja({ id, scena, naglowek, pelna = false, className = "", children }: {
  id: string
  scena: "jasna" | "szara" | "ciemna"
  naglowek: string
  pelna?: boolean
  className?: string
  children?: ReactNode
}) {
  return (
    <section id={id} data-sekcja={id} aria-labelledby={`${id}-naglowek`} className={`sz-sekcja sz-${scena} ${className}`}>
      <div className="sz-siatka">
        <h2 id={`${id}-naglowek`} className="sz-h2">{naglowek}</h2>
        {!pelna && children}
      </div>
      {pelna && children}
    </section>
  )
}
