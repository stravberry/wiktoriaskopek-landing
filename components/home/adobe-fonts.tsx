// Font akcentowy The Seasons z Adobe Fonts. Licencja Adobe: tylko przez web project (kit) z use.typekit.net,
// bez kopiowania plików fontu. ID kitu: NEXT_PUBLIC_ADOBE_KIT_ID (publiczne, 7 znaków z use.typekit.net/XXXXXXX.css).
// Ładowanie bez blokowania renderu: preconnect + arkusz dopinany skryptem (dynamicznie dodany <link> nie blokuje malowania).
// font-display ustawia się w ustawieniach projektu Adobe (zalecane: swap). Bez ID strona używa szeryfowego zapasu.

export const ADOBE_KIT_RE = /^[a-z0-9]{5,12}$/

export function adobeKitId(env: Record<string, string | undefined> = process.env): string | null {
  const id = (env.NEXT_PUBLIC_ADOBE_KIT_ID ?? "").trim().toLowerCase()
  return ADOBE_KIT_RE.test(id) ? id : null
}

export function AdobeFonts({ kitId }: { kitId: string | null }) {
  if (!kitId) return null
  const href = `https://use.typekit.net/${kitId}.css`
  const load = `(function(){var l=document.createElement("link");l.rel="stylesheet";l.href=${JSON.stringify(href)};document.head.appendChild(l)})()`
  return (
    <>
      <link rel="preconnect" href="https://use.typekit.net" crossOrigin="anonymous" />
      <link rel="preconnect" href="https://p.typekit.net" crossOrigin="anonymous" />
      <script dangerouslySetInnerHTML={{ __html: load }} />
      <noscript><link rel="stylesheet" href={href} /></noscript>
    </>
  )
}
