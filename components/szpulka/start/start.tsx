import { Przycisk } from "../przycisk"
import { DOPISEK, HASLO, KOTWICE, PRZYCISK, ZDANIE } from "../ustawienia"
import { Pokaz } from "./pokaz"
import { start } from "./teksty"
import "./start.css"

/** Sekcja 1: pierwszy ekran. Hasło i przycisk na jasnym, pod nimi pętla z aplikacji na pasie w kolorze jej tła. */
export function Start({ zapisy }: { zapisy: boolean }) {
  return (
    <section data-sekcja="start" aria-labelledby="start-naglowek" className="sz-start sz-jasna">
      <div className="sz-siatka sz-start-gora">
        {/* Na komputerze każde zdanie hasła stoi w osobnym wierszu. */}
        <h1 id="start-naglowek" className="sz-h1">
          {HASLO.split(/(?<=\.) /).map((zdanie) => <span key={zdanie}>{zdanie} </span>)}
        </h1>
        <p className="sz-duzy">{ZDANIE}</p>
        <div className="sz-start-dzialanie">
          <div className="sz-start-przyciski">
            <Przycisk zapisy={zapisy} miejsce="start" />
            {zapisy && <a href={`#${KOTWICE.kroki}`} className="sz-link">{PRZYCISK.pokaz}</a>}
          </div>
          <p className="sz-drobny sz-start-dopisek">{zapisy ? DOPISEK : start.dopisekBezZapisow}</p>
        </div>
      </div>
      <div className="sz-start-pas sz-ciemna">
        <Pokaz />
        <p className="sz-siatka sz-drobny">{start.podpis}</p>
      </div>
    </section>
  )
}
