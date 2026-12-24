"use client"

import Image from "next/image"
import { Sekcja } from "../sekcja"
import { KOTWICE } from "../ustawienia"
import { zdarzenie } from "../zdarzenie"
import pustaBiblioteka from "./img/pusta-biblioteka.webp"
import { pytania } from "./teksty"
import "./zapis.css"

/** Sekcja 8: kto to robi i pytania (część C). */
export function Pytania() {
  const { lista, schemat } = pytania
  return (
    <Sekcja id={KOTWICE.pytania} scena="jasna" naglowek={pytania.naglowek}>
      <div className="sz-kto">
        <figure className="sz-autorka">
          <Image src={pytania.zdjecie} alt={pytania.alt} width={1368} height={2048} sizes="(min-width: 1024px) 420px, 100vw" />
          <figcaption>
            {pytania.zdania.map((z) => <p key={z}>{z}</p>)}
          </figcaption>
        </figure>
        <div>
          <Image src={pustaBiblioteka} alt="" unoptimized className="sz-czytajaca" />
          <div className="sz-faq">
            {lista.map((p, i) => (
              <details key={p.id} open={i === 0} onToggle={(e) => { if (e.currentTarget.open && i > 0) zdarzenie("szp_faq", p.id) }}>
                <summary>{p.q}</summary>
                <div className="sz-odpowiedz">
                  <p>{p.a}</p>
                  {p.schemat && (
                    <div className="sz-schemat">
                      {[schemat.zostaje, schemat.wychodzi].map((strona) => (
                        <div key={strona.tytul}>
                          <strong>{strona.tytul}</strong>
                          <ul>{strona.rzeczy.map((r) => <li key={r}>{r}</li>)}</ul>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </details>
            ))}
          </div>
          <p className="sz-drobny sz-wymagania">{pytania.wymagania}</p>
        </div>
      </div>
    </Sekcja>
  )
}
