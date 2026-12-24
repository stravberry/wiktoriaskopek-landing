import { Przycisk } from "../przycisk"
import { DOPISEK, HASLO, KOTWICE, PRZYCISK, ZDANIE } from "../ustawienia"
import { Pokaz } from "./pokaz"
import { dane } from "./ruch"
import { start } from "./teksty"
import "./start.css"

/** Sekcja 1: pierwszy ekran. Film i oś pod nim to jedno: oś pokazuje, co AI robi z tym filmem. */
export function Start({ zapisy }: { zapisy: boolean }) {
  return (
    <section data-sekcja="start" aria-labelledby="start-naglowek" className="sz-start sz-jasna">
      <Pokaz>
        <h1 id="start-naglowek" className="sz-h1">{HASLO}</h1>
        <p className="sz-duzy">{ZDANIE}</p>
        <div className="sz-start-przyciski">
          <Przycisk zapisy={zapisy} miejsce="start" />
          {zapisy && <a href={`#${KOTWICE.kroki}`} className="sz-link">{PRZYCISK.pokaz}</a>}
        </div>
        <p className="sz-drobny sz-start-dopisek">{zapisy ? DOPISEK : start.dopisekBezZapisow}</p>
      </Pokaz>
      <p className="sz-siatka sz-drobny sz-start-podpis">{dane.przyklad ? start.podpisPrzyklad : start.podpis}</p>
    </section>
  )
}
