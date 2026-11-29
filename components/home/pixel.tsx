// Pixel art strony głównej w klimacie kotka z „Montuj bez montażysty”: sprite sheet + CSS steps(), tylko transform,
// leniwe ładowanie (<img loading="lazy">), pętla, bez ruchu przy prefers-reduced-motion (globals.css: .px-*).
// Grafiki: Higgsfield GPT Image 2.6, obróbka w Shared/montageframes-produkt/landing-assets/rekwizyty (kotek: …/kotek).
// Dekoracje: alt="" i aria-hidden, bo nie niosą treści (czytnik ekranu ich nie odczytuje).

type SpriteName = "kamera" | "klaps" | "telefon" | "kotek-bieg" | "kotek-lize"
const SPRITES: Record<SpriteName, { src: string; frames: number; cell: number; ms: number }> = {
  kamera: { src: "/home/pixel/kamera.webp", frames: 4, cell: 48, ms: 1600 },
  klaps: { src: "/home/pixel/klaps.webp", frames: 4, cell: 47, ms: 1400 },
  telefon: { src: "/home/pixel/telefon.webp", frames: 4, cell: 54, ms: 1800 },
  "kotek-bieg": { src: "/mf/kotek/kotek-bieg.webp", frames: 8, cell: 44, ms: 640 },
  "kotek-lize": { src: "/mf/kotek/kotek-lize.webp", frames: 6, cell: 44, ms: 1200 },
}

/** Jedna zapętlona animacja pixel art; `size` = bok w px (wielokrotność komórki daje ostre piksele). */
export function PixelSprite({ name, size, className = "" }: { name: SpriteName; size: number; className?: string }) {
  const s = SPRITES[name]
  return (
    <span aria-hidden className={`px-sprite ${className}`} style={{ "--px-size": `${size}px`, "--px-n": s.frames, "--px-ms": `${s.ms}ms` } as React.CSSProperties}>
      {/* eslint-disable-next-line @next/next/no-img-element -- sprite sheet: pełna szerokość arkusza, bez optymalizacji next/image */}
      <img src={s.src} alt="" loading="lazy" decoding="async" width={s.cell * s.frames} height={s.cell} draggable={false} />
    </span>
  )
}

/** Kotek przebiega przez szerokość sekcji (pętla ok. 9 s); przy „ogranicz ruch” siedzi po lewej i liże łapkę bez ruchu. */
export function KittenTrack({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`px-track ${className}`}>
      <div className="px-track-runner">
        <PixelSprite name="kotek-bieg" size={44} className="px-track-run" />
        <PixelSprite name="kotek-lize" size={44} className="px-track-still" />
      </div>
    </div>
  )
}
