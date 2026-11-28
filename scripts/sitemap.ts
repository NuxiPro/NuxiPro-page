import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { SITE_URL } from "../src/config/seo";

const ROOT = resolve(import.meta.dirname ?? ".", "..");
const ROUTES_DIR = join(ROOT, "src", "routes");

type Page = { loc: string };

// Lit le chemin declare dans createFileRoute('...').
// Retourne null si le fichier n'est pas une URL : __root (createRootRoute
// sans argument), helper/test colocalise, layout pathless (_...) ou
// route dynamique ($...) non enumerable dans un sitemap.
function routePathOf(file: string): string | null {
  const src = readFileSync(file, "utf-8");
  const match = src.match(/createFileRoute\(\s*["'`]([^"'`]+)["'`]\s*\)/);
  if (!match) return null;
  const segments = match[1].split("/").filter(Boolean);
  if (segments.some((s) => s.startsWith("_") || s.startsWith("$"))) return null;
  return `/${segments.join("/")}`;
}

// Toutes les URLs de src/routes, sans exception ni intervention :
// chaque fichier avec createFileRoute('...') apparait automatiquement.
// Les doublons (layout + index sur le meme chemin) sont dedoublonnes.
export function collectPages(): Page[] {
  const paths = new Set<string>();
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
        continue;
      }
      if (!entry.name.endsWith(".tsx")) continue;
      const urlPath = routePathOf(full);
      if (!urlPath) continue;
      paths.add(urlPath);
    }
  };
  walk(ROUTES_DIR);
  return [...paths]
    .map((urlPath) => {
      // Forme canonique : AVEC trailing slash (sauf "/"), identique aux
      // balises canonical/og:url emises par createPageHead.
      const canonicalPath = urlPath === "/" ? "/" : `${urlPath}/`;
      return { loc: `${SITE_URL}${canonicalPath}` };
    })
    .sort((a, b) => a.loc.localeCompare(b.loc));
}

export function buildSitemapXml(): string {
  const urls = collectPages()
    .map((p) => `  <url>\n    <loc>${p.loc}</loc>\n  </url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

// Genere public/sitemap.xml avant le build (voir script "build").
// Vite le copie ensuite dans dist/client. Une seule source de verite :
// les routes. Ajouter une page = elle apparait au prochain deploy,
// sans edition manuelle, sans risque d'URL 404 dans le sitemap.
if (import.meta.main) {
  mkdirSync(join(ROOT, "public"), { recursive: true });
  writeFileSync(join(ROOT, "public", "sitemap.xml"), buildSitemapXml());
  console.log(`[sitemap] public/sitemap.xml genere (${collectPages().length} URLs)`);
}
