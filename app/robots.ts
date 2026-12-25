import type { MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/_next/", "/static/", "/admin", "/montageframes/konto", "/montageframes/poradnik", "/montageframes/dziekujemy", "/montageframes/dev/", "/audyt/", "/lista/"],
    },
    sitemap: "https://www.wiktoriaskopek.pl/sitemap.xml",
  }
}
