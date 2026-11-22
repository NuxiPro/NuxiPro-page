import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Navbar } from "../components/Navbar";
import { IconCodeberg, MailIcon, XTwitterIcon } from "../components/svg-icon";
import {
  buildBreadcrumbSchema,
  createPageHead,
  ORG_EMAIL,
  SITE_NAME,
  SITE_URL,
  WEBSITE_ID,
} from "../config/seo";
import { useTranslation } from "../i18n";

/* ────────────────────────────────────────────────────────────
 * Constantes (hors composant : stables, jamais recréées)
 * ──────────────────────────────────────────────────────────── */

const TITLE = "Contact NuxiPro — Support & Feedback";
const DESCRIPTION =
  "Contact the NuxiPro team for questions, feedback, or support. Reach us by email, Codeberg, or X — we reply quickly and are here to help you succeed.";
// Renommé : `URL` masquait le constructeur global `URL`.
const PAGE_URL = `${SITE_URL}/contact/`;

// Source unique de vérité : liens, schema.org et affichage ne peuvent plus diverger.
const CONTACT_EMAIL = ORG_EMAIL;
const CODEBERG_URL = "https://codeberg.org/NuxiPro";
const X_URL = "https://x.com/Tybass450";

const KEYWORDS = [
  // Marque + intention
  "NuxiPro contact",
  "NuxiPro support",
  "NuxiPro feedback",
  "contact NuxiPro team",
  // Support / communauté
  "kanban support",
  "bug report",
  "feature request",
  "Codeberg",
  // Français
  "contacter NuxiPro",
  "support NuxiPro",
  "retour utilisateur",
  "signaler un bug",
].join(", ");

const contactPageSchema = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  name: TITLE,
  description: DESCRIPTION,
  url: PAGE_URL,
  isPartOf: { "@type": "WebSite", "@id": WEBSITE_ID, name: SITE_NAME, url: SITE_URL },
};

const breadcrumbSchema = buildBreadcrumbSchema([
  { name: "Home", url: `${SITE_URL}/` },
  { name: "Contact", url: PAGE_URL },
]);

const ICON_BOX_BASE =
  "w-10 h-10 rounded-lg bg-teal/10 flex items-center justify-center text-teal flex-shrink-0";

/* ────────────────────────────────────────────────────────────
 * Route
 * ──────────────────────────────────────────────────────────── */

export const Route = createFileRoute("/contact")({
  head: () =>
    createPageHead({
      title: TITLE,
      description: DESCRIPTION,
      url: PAGE_URL,
      extraMeta: [{ name: "keywords", content: KEYWORDS }],
      jsonLd: [contactPageSchema, breadcrumbSchema],
    }),
  component: ContactPage,
});

/* ────────────────────────────────────────────────────────────
 * Composants
 * ──────────────────────────────────────────────────────────── */

type ContactCardProps = {
  href: string;
  external?: boolean;
  icon: ReactNode;
  iconBoxClassName?: string;
  label: string;
  value: string;
};

function ContactCard({
  href,
  external = false,
  icon,
  iconBoxClassName = "",
  label,
  value,
}: ContactCardProps) {
  const externalProps = external ? { target: "_blank", rel: "noopener noreferrer" } : {};

  return (
    <a
      href={href}
      {...externalProps}
      className="flex items-center gap-3 p-4 rounded-xl border border-hairline bg-surface-card hover:bg-surface-card-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
    >
      <div aria-hidden="true" className={`${ICON_BOX_BASE} ${iconBoxClassName}`}>
        {icon}
      </div>
      <div className="min-w-0">
        <div className="text-[14px] font-medium text-ink">{label}</div>
        <div className="text-[13px] text-muted-soft break-words">{value}</div>
      </div>
    </a>
  );
}

function ContactPage() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-canvas-alt text-ink font-body">
      <Navbar />

      <main className="max-w-lg mx-auto py-16 px-4">
        <div className="text-center mb-10">
          <h1 className="text-2xl font-heading font-semibold tracking-tight mb-2">
            {t("contact.title")}
          </h1>
          <p className="text-[15px] text-muted">{t("contact.subtitle")}</p>
        </div>

        <div className="space-y-4">
          <ContactCard
            href={`mailto:${CONTACT_EMAIL}`}
            icon={<MailIcon />}
            label={t("contact.email")}
            value={t("contact.emailValue")}
          />
          <ContactCard
            href={CODEBERG_URL}
            external
            icon={<IconCodeberg />}
            iconBoxClassName="overflow-hidden border border-hairline p-1 [&_svg]:h-full [&_svg]:w-full"
            label={t("contact.codeberg")}
            value={t("contact.codebergValue")}
          />
          <ContactCard
            href={X_URL}
            external
            icon={<XTwitterIcon />}
            label={t("contact.twitter")}
            value={t("contact.twitterValue")}
          />
        </div>

        <div className="mt-10 text-center">
          <Link to="/" className="text-[13px] text-muted hover:text-ink transition-colors">
            {t("contact.back")}
          </Link>
        </div>
      </main>
    </div>
  );
}
