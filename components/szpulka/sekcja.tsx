import type { ReactNode } from "react"

export function NaglowekSekcji({ id, children }: { id: string; children: ReactNode }) {
  return <h2 id={`${id}-naglowek`} className="sz-h2">{children}</h2>
}

/** Wspólna oprawa sekcji: scena (tło i kolory), kotwica i nagłówek h2. `pelna` = treść od krawędzi do krawędzi, `wlasny` = sekcja sama rysuje nagłówek w treści. */
export function Sekcja({ id, scena, naglowek, pelna = false, wlasny = false, className = "", children }: {
  id: string
  scena: "jasna" | "szara" | "ciemna"
  naglowek: string
  pelna?: boolean
  wlasny?: boolean
  className?: string
  children?: ReactNode
}) {
  return (
    <section id={id} data-sekcja={id} aria-labelledby={`${id}-naglowek`} className={`sz-sekcja sz-${scena} ${className}`}>
      <div className="sz-siatka">
        {!wlasny && <NaglowekSekcji id={id}>{naglowek}</NaglowekSekcji>}
        {!pelna && children}
      </div>
      {pelna && children}
    </section>
  )
}
