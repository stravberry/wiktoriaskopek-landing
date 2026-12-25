"use client"

import { useState, type ReactNode } from "react"
import { Sekcja } from "../sekcja"
import { Film } from "../film"
import { reszta, style } from "./teksty"

const K = reszta.kafle

function Kafel({ klasa, tytul, podpis, children }: { klasa: string; tytul: string; podpis: string; children?: ReactNode }) {
  return (
    <article className={`sz-d-kafel ${klasa}`}>
      {children}
      <div className="sz-d-kafel-opis">
        <h3>{tytul}</h3>
        <p>{podpis}</p>
      </div>
    </article>
  )
}

/** Sekcja 7: kafle. Film pilnuje limitu dwóch grających naraz; „Czysty głos” porównuje przed/po dopiero z prawdziwym dźwiękiem. */
export function Reszta() {
  const [glos, setGlos] = useState<"przed" | "po">("przed")
  // Dźwięk dopiero po kliknięciu „Przed” albo „Po”: wcześniej film gra wyciszony.
  const [dzwiek, setDzwiek] = useState(false)
  const posluchaj = (co: "przed" | "po") => { setGlos(co); setDzwiek(reszta.czystyGlosGra) }
  const [wszystkie, setWszystkie] = useState(false)

  return (
    <Sekcja id="reszta" scena="szara" naglowek={reszta.naglowek}>
      <div className="sz-d-mozaika">
        <Kafel klasa="sz-d-duzy" tytul={K.prompter.tytul} podpis={K.prompter.podpis}>
          <Film plik="/szpulka/style/prompter" proporcje="16/10" opis="Prompter: nagranie scena po scenie" petla przycisk />
        </Kafel>

        <Kafel klasa="sz-d-sredni" tytul={K.wielkieSlowo.tytul} podpis={K.wielkieSlowo.podpis}>
          <Film plik="/szpulka/style/slowo" plikTel="/szpulka/style/slowo-tel" proporcje="16/10" opis="Wielkie słowo za głową" petla przycisk />
        </Kafel>

        <Kafel klasa="sz-d-sredni" tytul={K.czystyGlos.tytul} podpis={reszta.czystyGlosGra ? K.czystyGlos.podpisPorownania : K.czystyGlos.podpis}>
          {reszta.czystyGlosGra ? (
            <>
              <div className="sz-d-glos" role="group" aria-label="Porównanie: przed i po">
                <div className="sz-d-glos-przelacznik">
                  <button type="button" aria-pressed={glos === "przed"} onClick={() => posluchaj("przed")}>{reszta.przyciskCzystyGlos.przed}</button>
                  <button type="button" aria-pressed={glos === "po"} onClick={() => posluchaj("po")}>{reszta.przyciskCzystyGlos.po}</button>
                </div>
                <Film key={glos} plik={glos === "przed" ? "/szpulka/style/glos-przed" : "/szpulka/style/glos-po"} proporcje="16/10" opis={`Czysty głos, ${glos === "przed" ? "przed" : "po"} oczyszczeniu`} dzwiek={dzwiek} petla przycisk />
              </div>
              <p className="sz-d-uwaga">{reszta.uwagaCzystyGlos}</p>
            </>
          ) : (
            <Film plik="/szpulka/style/glos-po" proporcje="16/10" opis="Czysty głos: fala nagrania bez szumu" petla przycisk />
          )}
        </Kafel>

        <Kafel klasa="sz-d-maly" tytul={K.przejscia.tytul} podpis={K.przejscia.podpis}>
          <Film plik="/szpulka/style/przejscia" proporcje="16/10" opis="Przejścia między ujęciami" petla przycisk />
        </Kafel>

        <Kafel klasa="sz-d-maly" tytul={K.dzwieki.tytul} podpis={K.dzwieki.podpis}>
          <Film plik="/szpulka/style/dzwieki" proporcje="16/10" opis="Biblioteka dźwięków" petla przycisk />
        </Kafel>

        <Kafel klasa="sz-d-maly" tytul={K.formaty.tytul} podpis={K.formaty.podpis}>
          <Film plik="/szpulka/style/formaty" proporcje="16/10" opis="Zmiana formatu z 9:16 na 16:9" petla przycisk />
        </Kafel>

        <Kafel klasa="sz-d-maly sz-d-tekst" tytul={K.skroty.tytul} podpis={K.skroty.podpis}>
          <div className="sz-d-klawisze" aria-hidden="true">{reszta.klawisze.map((k) => <kbd key={k}>{k}</kbd>)}</div>
        </Kafel>
      </div>

      <p className="sz-d-podpis">{style.podpisMaterialu}</p>

      <div className="sz-d-wszystkie">
        <button type="button" className="sz-przycisk sz-przycisk-cichy" aria-expanded={wszystkie} aria-controls="sz-d-lista" onClick={() => setWszystkie((v) => !v)}>
          {reszta.przyciskWszystkie}
        </button>
        <ul id="sz-d-lista" className="sz-d-lista" hidden={!wszystkie}>
          {reszta.listaFunkcji.map((f) => <li key={f}>{f}</li>)}
        </ul>
      </div>
    </Sekcja>
  )
}
