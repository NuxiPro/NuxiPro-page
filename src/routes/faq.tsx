import { createFileRoute, Link } from "@tanstack/react-router";
import { useId, useMemo, useState } from "react";
import { JsonLd } from "../components/JsonLd";
import { Navbar } from "../components/Navbar";
import { ChevronDownIcon } from "../components/svg-icon";
import { buildBreadcrumbSchema, createPageHead, SITE_URL } from "../config/seo";
import { useTranslation } from "../i18n";

const FAQ_TITLE = "FAQ - NuxiPro";
const FAQ_DESCRIPTION =
  "Frequently asked questions about NuxiPro, the minimalist personal task manager with automatic archiving.";
const FAQ_URL = `${SITE_URL}/faq/`;

// Nombre d'entrées dans les fichiers de traduction (faq.q1 … faq.qN).
// Pour ajouter une question : ajouter les clés i18n puis incrémenter ce nombre.
const FAQ_COUNT = 10;

const KEYWORDS = [
  // Marque + intention
  "NuxiPro FAQ",
  "NuxiPro questions",
  // Produit
  "kanban FAQ",
  "task manager questions",
  "automatic archiving",
  "how automatic task archiving works",
  "minimalist productivity",
  // Français
  "FAQ NuxiPro",
  "questions fréquentes kanban",
  "archivage automatique des tâches",
  "gestionnaire de tâches minimaliste",
].join(", ");

const breadcrumbSchema = buildBreadcrumbSchema([
  { name: "Home", url: `${SITE_URL}/` },
  { name: "FAQ", url: FAQ_URL },
]);

/* ────────────────────────────────────────────────────────────
 * Route
 * ──────────────────────────────────────────────────────────── */

export const Route = createFileRoute("/faq")({
  head: () =>
    createPageHead({
      title: FAQ_TITLE,
      description: FAQ_DESCRIPTION,
      url: FAQ_URL,
      extraMeta: [{ name: "keywords", content: KEYWORDS }],
      jsonLd: [breadcrumbSchema],
    }),
  component: FAQPage,
});

/* ────────────────────────────────────────────────────────────
 * Composants
 * ──────────────────────────────────────────────────────────── */

type FaqItemProps = {
  id: string;
  question: string;
  answer: string;
  isOpen: boolean;
  onToggle: () => void;
};

/**
 * Accordéon selon le pattern ARIA "disclosure" (bouton + région).
 * Remplace <details> contrôlé par React : celui-ci se désynchronisait
 * quand le navigateur modifiait `open` lui-même (recherche Ctrl+F, etc.).
 */
function FaqItem({ id, question, answer, isOpen, onToggle }: FaqItemProps) {
  const buttonId = `${id}-button`;
  const panelId = `${id}-panel`;

  return (
    <div className="border-b border-hairline">
      <h2>
        <button
          id={buttonId}
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={onToggle}
          className="group flex w-full items-center justify-between gap-4 py-5 text-left text-[15px] font-medium text-ink hover:text-teal transition-colors duration-300 ease-out active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal rounded-sm"
        >
          <span
            className={`transition-transform duration-300 ease-out motion-reduce:transition-none ${
              isOpen ? "translate-x-1" : "translate-x-0"
            }`}
          >
            {question}
          </span>
          <ChevronDownIcon
            aria-hidden="true"
            className={`shrink-0 text-muted transition-transform duration-300 ease-out motion-reduce:transition-none ${
              isOpen ? "rotate-180 scale-110" : "scale-100"
            }`}
          />
        </button>
      </h2>

      {/* grid-rows 0fr → 1fr : animation d'ouverture ET de fermeture sans mesurer la hauteur.
          `invisible` retire le contenu fermé du focus clavier et des lecteurs d'écran. */}
      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        className={`grid transition-[grid-template-rows,visibility] duration-300 ease-out motion-reduce:transition-none ${
          isOpen ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <div className="pb-5 text-[14px] leading-[1.8] text-muted whitespace-pre-line">
            {answer}
          </div>
        </div>
      </div>
    </div>
  );
}

function FAQPage() {
  const { t } = useTranslation();
  const baseId = useId();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  // Construit la liste depuis les clés i18n et ignore les entrées vides ou
  // non traduites (si `t` renvoie la clé brute) : plus de "faq.q11" affiché.
  const faqs = useMemo(
    () =>
      Array.from({ length: FAQ_COUNT }, (_, i) => {
        const qKey = `faq.q${i + 1}`;
        const aKey = `faq.a${i + 1}`;
        return { q: t(qKey), a: t(aKey), qKey, aKey };
      }).filter(({ q, a, qKey, aKey }) => Boolean(q) && Boolean(a) && q !== qKey && a !== aKey),
    [t],
  );

  const faqSchema = useMemo(
    () => ({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map(({ q, a }) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    }),
    [faqs],
  );

  return (
    <div className="min-h-screen bg-canvas-alt text-ink font-body">
      {faqs.length > 0 && <JsonLd data={faqSchema} />}

      <Navbar />

      <main className="max-w-[640px] mx-auto px-6 pt-10 pb-16">
        <Link
          to="/"
          className="group inline-flex items-center gap-1 text-muted hover:text-ink text-sm transition-all duration-300 ease-out hover:gap-2 active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100"
        >
          <span
            aria-hidden="true"
            className="transition-transform duration-300 ease-out group-hover:-translate-x-1 motion-reduce:transition-none"
          >
            &larr;
          </span>
          {t("legal.back")}
        </Link>

        <h1 className="font-heading text-[28px] font-normal mt-[60px] mb-10">{t("faq.title")}</h1>

        <section aria-label={t("nav.faq")}>
          {faqs.map(({ q, a, qKey }, i) => (
            <FaqItem
              key={qKey}
              id={`${baseId}-faq-${i}`}
              question={q}
              answer={a}
              isOpen={openIndex === i}
              onToggle={() => setOpenIndex((current) => (current === i ? null : i))}
            />
          ))}
        </section>
      </main>
    </div>
  );
}
