import { HASLO } from "../ustawienia"

/** Sekcja 1: pierwszy ekran (część A). */
export function Start({ zapisy }: { zapisy: boolean }) {
  return (
    <section data-sekcja="start" data-zapisy={zapisy} aria-labelledby="start-naglowek" className="sz-sekcja sz-jasna">
      <div className="sz-siatka">
        <h1 id="start-naglowek" className="sz-h1">{HASLO}</h1>
      </div>
    </section>
  )
}
