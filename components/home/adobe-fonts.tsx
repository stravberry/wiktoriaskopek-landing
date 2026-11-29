// Font akcentowy The Seasons z Adobe Fonts. Licencja Adobe: tylko przez web project (kit) z use.typekit.net,
// bez kopiowania plików fontu. ID kitu: NEXT_PUBLIC_ADOBE_KIT_ID (publiczne, 7 znaków z use.typekit.net/XXXXXXX.css).
// Ładowanie bez blokowania renderu: preconnect + arkusz dopinany skryptem (dynamicznie dodany <link> nie blokuje malowania).
// Kit ma font-display:auto (blok do 3 s), a własne @font-face z plikami Adobe ominęłoby licznik kitu (licencja).
// Dlatego The Seasons włączamy dopiero po pobraniu (Font Loading API → klasa html.ts-ready): do tego czasu tekst jest
// w szeryfie zastępczym, czyli zachowanie jak swap, bez niewidocznego tekstu. Bez ID strona zostaje na zapasie.

export const ADOBE_KIT_RE = /^[a-z0-9]{5,12}$/

export function adobeKitId(env: Record<string, string | undefined> = process.env): string | null {
  const id = (env.NEXT_PUBLIC_ADOBE_KIT_ID ?? "").trim().toLowerCase()
  return ADOBE_KIT_RE.test(id) ? id : null
}

export function AdobeFonts({ kitId }: { kitId: string | null }) {
  if (!kitId) return null
  const href = `https://use.typekit.net/${kitId}.css`
  const load = `(function(){var d=document,l=d.createElement("link");l.rel="stylesheet";l.href=${JSON.stringify(href)};l.onload=function(){if(!d.fonts||!d.fonts.load)return;Promise.all([d.fonts.load('400 1em "the-seasons"'),d.fonts.load('italic 400 1em "the-seasons"')]).then(function(r){if(r[0].length||r[1].length)d.documentElement.classList.add("ts-ready")}).catch(function(){})};d.head.appendChild(l)})()`
  return (
    <>
      <link rel="preconnect" href="https://use.typekit.net" crossOrigin="anonymous" />
      <link rel="preconnect" href="https://p.typekit.net" crossOrigin="anonymous" />
      <script dangerouslySetInnerHTML={{ __html: load }} />
      <noscript><link rel="stylesheet" href={href} /></noscript>
    </>
  )
}
