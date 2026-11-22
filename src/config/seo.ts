export const SITE_URL = "https://nuxipro.com";
export const SITE_NAME = "NuxiPro";
// IMPORTANT: must stay 1:1 with <title> in index.html to avoid JS hydration overwriting SEO title (anti-overwriting)
export const SITE_TITLE = "NuxiPro – Automated task archiving for your Kanban workspace";
export const SITE_DESCRIPTION =
  "Stop wasting time manually archiving your tasks. With NuxiPro, your workspace cleans itself automatically.";
export const SITE_IMAGE = `${SITE_URL}/og-image.png`;
export const TWITTER_CREATOR = "@Tybass450";

// Demo — single source of truth for JSON-LD (Offer/hasPart/sameAs/relatedLink)
export const DEMO_URL = "https://demo.nuxipro.com/";
export const DEMO_URL_CANONICAL = "https://demo.nuxipro.com";
export const SOFTWARE_VERSION = "1.0.0";
export const ORG_EMAIL = "contact@nuxipro.com";
export const ORG_LOGO = `${SITE_URL}/logo.png`;

// @id schema.org : une seule définition, réutilisée partout pour que les références se rejoignent
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const ORG_ID = `${SITE_URL}/#organization`;
export const SOFTWARE_ID = `${SITE_URL}/#software`;
export const DEMO_ID = `${SITE_URL}/#demo`;

// Disambiguation — critical for Google/Bing brand understanding (GEO/AEO)
export const SOFTWARE_DISAMBIGUATING_DESCRIPTION =
  "NuxiPro is a SaaS software application for personal Kanban task management with automatic archiving of completed tasks. Not affiliated with Nuxt, Nuxt Pro, Nexi, or any chemical or industrial product. NuxiPro runs in any modern web browser as a BusinessApplication.";

/* ────────────────────────────────────────────────────────────
 * JSON-LD (schema.org)
 * ──────────────────────────────────────────────────────────── */

export type JsonLdData = Record<string, unknown>;

const JSON_LD_ESCAPES: Record<string, string> = {
  "<": "\\u003c",
  ">": "\\u003e",
  "&": "\\u0026",
  "\u2028": "\\u2028",
  "\u2029": "\\u2029",
};

/**
 * Sérialise un objet en JSON sûr à injecter dans un <script>.
 * Échappe `<`, `>`, `&` (impossible de fermer la balise ou d'ouvrir un commentaire HTML)
 * et les séparateurs de ligne U+2028/2029.
 */
export function serializeJsonLd(data: JsonLdData): string {
  return JSON.stringify(data).replace(/[<>&\u2028\u2029]/g, (c) => JSON_LD_ESCAPES[c] ?? c);
}

export function buildBreadcrumbSchema(items: ReadonlyArray<{ name: string; url: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/* ────────────────────────────────────────────────────────────
 * Head
 * ──────────────────────────────────────────────────────────── */

export function createPageHead({
  title,
  description,
  url,
  links = [],
  extraMeta = [],
  jsonLd = [],
  canonical = true,
}: {
  title: string;
  description: string;
  url: string;
  links?: readonly object[];
  extraMeta?: readonly object[];
  /** Données structurées statiques (ne dépendant pas de la langue) injectées dans le <head>. */
  jsonLd?: readonly JsonLdData[];
  canonical?: boolean;
}) {
  return {
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "robots", content: "index, follow" },
      { name: "author", content: "Sebastien Babas" },
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { property: "og:image", content: SITE_IMAGE },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:locale", content: "en_US" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:creator", content: TWITTER_CREATOR },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: SITE_IMAGE },
      ...extraMeta,
    ],
    links: [...(canonical ? [{ rel: "canonical", href: url }] : []), ...links],
    scripts: jsonLd.map((data) => ({
      type: "application/ld+json",
      children: serializeJsonLd(data),
    })),
  };
}
