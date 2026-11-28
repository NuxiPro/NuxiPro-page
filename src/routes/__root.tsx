import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { useEffect } from "react";
import { initAnalytics } from "../config/analytics";
import {
  createPageHead,
  DEMO_ID,
  DEMO_URL,
  DEMO_URL_CANONICAL,
  ORG_EMAIL,
  ORG_ID,
  ORG_LOGO,
  SITE_DESCRIPTION,
  SITE_IMAGE,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
  SOFTWARE_DISAMBIGUATING_DESCRIPTION,
  SOFTWARE_ID,
  SOFTWARE_VERSION,
  WEBSITE_ID,
} from "../config/seo";
import { I18nProvider, useTranslation } from "../i18n";
import appCss from "../styles.css?url";

const CENTER_URL = "https://center.nuxipro.com";
const FOUNDER = { "@type": "Person", name: "Sébastien Babas" } as const;

// Global site/product entities only; keep availability facts aligned with visible copy.
const SITE_GRAPH = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      url: `${SITE_URL}/`,
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      inLanguage: "en",
      publisher: { "@id": ORG_ID },
      hasPart: [{ "@id": SOFTWARE_ID }, { "@id": DEMO_ID }],
    },
    {
      "@type": "Organization",
      "@id": ORG_ID,
      name: SITE_NAME,
      alternateName: ["NuxiPro Software", "NuxiPro Kanban"],
      identifier: SITE_URL,
      url: `${SITE_URL}/`,
      logo: ORG_LOGO,
      email: ORG_EMAIL,
      description:
        "NuxiPro is a software company building minimalist productivity tools for personal Kanban task management.",
      founder: FOUNDER,
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer service",
        email: ORG_EMAIL,
        availableLanguage: ["English", "French"],
      },
      address: { "@type": "PostalAddress", addressCountry: "FR" },
      sameAs: [
        "https://twitter.com/Tybass450",
        "https://github.com/NuxiPro",
        "https://codeberg.org/NuxiPro",
        "https://www.producthunt.com/products/nuxipro",
      ],
      relatedLink: [DEMO_URL, CENTER_URL],
    },
    {
      "@type": "SoftwareApplication",
      "@id": SOFTWARE_ID,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      applicationCategory: "BusinessApplication",
      applicationSubCategory: "Task Management Software",
      operatingSystem: "All (Web Browser)",
      softwareVersion: SOFTWARE_VERSION,
      description:
        "NuxiPro is a personal Kanban app that automatically archives completed tasks. The full version is coming soon; a free demo without an account is available for a limited time.",
      disambiguatingDescription: SOFTWARE_DISAMBIGUATING_DESCRIPTION,
      screenshot: SITE_IMAGE,
      datePublished: "2026-01-01",
      relatedLink: [DEMO_URL, CENTER_URL],
      author: FOUNDER,
      publisher: { "@id": ORG_ID },
      audience: {
        "@type": "Audience",
        audienceType: "Developers, Solo Founders, Freelancers, Independent Workers",
      },
      featureList: [
        "Automatic task archiving from Done column",
        "Automated Kanban board cleanup",
        "Single-user and personal focus",
        "Zero visual clutter and zero manual friction",
        "No team or collaboration overhead",
        "No useless features — focus on what matters",
        "Quick start — ready to use from day one",
        "Interactive live demo without registration",
      ],
    },
    {
      "@type": "WebApplication",
      "@id": DEMO_ID,
      name: "NuxiPro — Interactive Demo",
      description:
        "Free interactive demo of NuxiPro — try automatic Kanban archiving without an account. Available for a limited time; demo data stays in your browser.",
      url: DEMO_URL,
      applicationCategory: "BusinessApplication",
      operatingSystem: "All (Web Browser)",
      isPartOf: { "@id": SOFTWARE_ID },
      publisher: { "@id": ORG_ID },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        url: DEMO_URL_CANONICAL,
        availability: "https://schema.org/InStock",
        description: "Free, no-account demo available for a limited time.",
      },
      featureList: [
        "Instant archiving from Done column",
        "No account required",
        "Browser-only storage for testing",
        "Available for a limited time",
      ],
    },
  ],
};

export const Route = createRootRoute({
  head: () =>
    createPageHead({
      title: SITE_TITLE,
      description: SITE_DESCRIPTION,
      url: `${SITE_URL}/`,
      // Pas de canonical ici : chaque route feuille emet le sien, sinon
      // TanStack concatene les heads et Google recoit 2 canonicals.
      canonical: false,
      jsonLd: [SITE_GRAPH],
      links: [
        { rel: "manifest", href: "/manifest.json" },
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" as const },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..900;1,9..144,300..900&family=Inter:wght@400;500;600&display=swap",
        },
        { rel: "stylesheet", href: appCss },
        { rel: "icon", type: "image/svg+xml", href: "/icon.svg" },
      ],
    }),
  component: RootComponent,
  notFoundComponent: () => <div>Page not found</div>,
});

// SSR shell - lisible pour crawlers et IA (HeadContent + Scripts obligatoires pour Start)
function RootComponent() {
  return (
    <html lang="en" className="light">
      <head>
        <HeadContent />
      </head>
      <body>
        <I18nProvider>
          <App />
        </I18nProvider>
        <Scripts />
      </body>
    </html>
  );
}

function App() {
  const { locale } = useTranslation();

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    initAnalytics();
  }, []);

  return <Outlet />;
}
