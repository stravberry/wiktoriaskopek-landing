import Image from "next/image"
import { MF_PANEL_SHOTS, type MfShowcase } from "@/lib/mf/content"
import { LazyVideo } from "@/components/mf/lazy-video"
import { Reveal } from "@/components/mf/motion"
import { PanelClip } from "@/components/mf/apple"
import { nobr } from "@/lib/typo"

/** Jedna funkcja = jedna sekcja z własnym filmem (i zrzutem panelu, jeśli jest). */
export function ShowcaseBlock({ f, flip, dark = false }: { f: MfShowcase; flip: boolean; dark?: boolean }) {
  return (
    <section id={f.id} aria-labelledby={`${f.id}-title`} className={`scroll-mt-6 ${dark ? "mf-tone-dark py-24 md:py-36" : "py-24 md:py-36"}`}>
      <div className={`mf-wrap grid items-center gap-10 md:gap-16 ${!f.video ? "" : f.video.aspect === "16/9" ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]" : f.video.aspect === "4/5" ? "md:grid-cols-[minmax(0,1fr)_400px]" : "md:grid-cols-[minmax(0,1fr)_320px]"}`}>
        <Reveal className={flip && f.video ? "md:order-2" : ""}>
          <h3 id={`${f.id}-title`} className="text-[clamp(2rem,4.2vw,3.5rem)] font-extrabold leading-[1] tracking-[-0.04em] [text-wrap:balance]">{f.title}</h3>
          <p className="mf-lead mt-4 max-w-[46ch]">{nobr(f.lead)}</p>
          <ul className="mt-6 flex max-w-[56ch] list-disc flex-col gap-3 pl-5 leading-[1.6]">
            {f.points.map((x) => <li key={x}>{x}</li>)}
          </ul>
          {f.clip && <PanelClip clip={f.clip} className="mt-8 aspect-[4/5] w-full rounded-[20px] sm:aspect-video" />}
          {f.image && (
            <Image src={f.image.src} alt={f.image.alt} width={f.image.w} height={f.image.h} sizes="(min-width: 1024px) 760px, 92vw" className="mt-8 w-full rounded-[20px] bg-[var(--h-surface)]" />
          )}
        </Reveal>
        {f.video && (
          <Reveal delay={0.08} className={flip ? "md:order-1" : ""}>
            <LazyVideo
              className={`${f.video.aspect === "16/9" ? "aspect-video bg-[#1d1d1f] object-cover" : f.video.aspect === "4/5" ? "mx-auto aspect-[4/5] max-w-[400px] bg-[#f5f5f7] object-contain" : "mx-auto aspect-[9/16] max-w-[320px] bg-[#1d1d1f] object-cover"} w-full rounded-[24px]`}
              src={f.video.src}
              poster={f.video.poster}
              label={`Film: ${f.title} w MontageFrames`}
            />
          </Reveal>
        )}
      </div>
    </section>
  )
}

/** Zrzuty panelu w poziomym pasku (telefon) albo siatce 2×2 (komputer). */
export function PanelShots() {
  return (
    <ul className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-4 md:mx-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0" aria-label="Ekrany panelu">
      {MF_PANEL_SHOTS.map((s) => (
        <li key={s.src} className="mf-lift w-[84vw] shrink-0 snap-start md:w-auto">
          <figure>
            <Image src={s.src} alt={s.alt} width={1440} height={900} sizes="(min-width: 768px) 600px, 84vw" className="w-full rounded-[20px] bg-[var(--h-surface)]" />
            <figcaption className="mt-3 text-[17px] font-semibold">{s.title}</figcaption>
          </figure>
        </li>
      ))}
    </ul>
  )
}
