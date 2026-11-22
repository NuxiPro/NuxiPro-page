import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import FadeIn from "../components/FadeIn";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { ScrollChevron } from "../components/svg-icon";
import { Waitlist } from "../components/Waitlist";
import {
  createPageHead,
  DEMO_URL,
  SITE_DESCRIPTION,
  SITE_TITLE,
  SITE_URL,
} from "../config/seo";
import { trackClick, useSectionTracking } from "../hooks/useSectionTracking";
import { useTranslation } from "../i18n";


const SCROLL_THRESHOLD_PX = 30;
const CTA_BASE =
  "bg-teal text-white font-medium rounded-lg shadow-[0_2px_12px_rgba(15,118,110,0.2)] hover:shadow-[0_6px_24px_rgba(15,118,110,0.3)] hover:scale-[1.03] active:scale-[0.97] transition-all duration-150 motion-reduce:transition-none motion-reduce:hover:scale-100 motion-reduce:active:scale-100 text-sm inline-block";

const BENEFITS = [
  { title: "benefits.1.title", text: "benefits.1.text" },
  { title: "benefits.2.title", text: "benefits.2.text" },
  { title: "benefits.3.title", text: "benefits.3.text" },
  { title: "benefits.4.title", text: "benefits.4.text" },
  { title: "benefits.5.title", text: "benefits.5.text" },
] as const;

const KEYWORDS =
  "NuxiPro, nuxipro, NuxiPro Kanban, task manager, automatic task archiving, kanban, minimalist productivity, personal kanban, done column cleanup";

function useHasScrolled(
  rootRef: React.RefObject<HTMLElement | null>,
  threshold = SCROLL_THRESHOLD_PX,
) {
  const [hasScrolled, setHasScrolled] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    let frame = 0;

    const readPosition = (target: EventTarget | null | undefined) => {
      const root = rootRef.current;

      // Scroll du document (cas standard)
      const docTop =
        window.scrollY ||
        document.scrollingElement?.scrollTop ||
        document.documentElement.scrollTop ||
        document.body.scrollTop ||
        0;

      // Scroll d'un conteneur qui englobe la page
      if (
        target instanceof HTMLElement &&
        root &&
        target !== root &&
        target.contains(root)
      ) {
        return Math.max(docTop, target.scrollTop);
      }

      // Le conteneur racine lui-même scrolle
      if (target instanceof HTMLElement && root && target === root) {
        return Math.max(docTop, target.scrollTop);
      }

      return docTop;
    };

    const update = (event?: Event) => {
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        setHasScrolled(readPosition(event?.target) > threshold);
      });
    };

    update();
    window.addEventListener("scroll", update, { passive: true, capture: true });
    window.addEventListener("resize", update, { passive: true });

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update, { capture: true });
      window.removeEventListener("resize", update);
    };
  }, [rootRef, threshold]);

  return hasScrolled;
}

/**
 * Retourne `true` tant que l'élément observé n'est PAS visible à l'écran.
 * Se dégrade proprement si IntersectionObserver n'existe pas.
 */
function useIsOutOfView(ref: React.RefObject<HTMLElement | null>) {
  const [isOutOfView, setIsOutOfView] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsOutOfView(!entry.isIntersecting),
      { threshold: 0.1 },
    );
    observer.observe(el);

    return () => observer.disconnect();
  }, [ref]);

  return isOutOfView;
}

/** Respecte `prefers-reduced-motion` pour le scroll programmatique. */
function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/* ────────────────────────────────────────────────────────────
 * Composants
 * ──────────────────────────────────────────────────────────── */

function CtaButton({
  href,
  onClick,
  children,
  className = "",
}: {
  href: string;
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      className={`${CTA_BASE} ${className}`}
    >
      {children}
    </a>
  );
}

/* ────────────────────────────────────────────────────────────
 * Route
 * ──────────────────────────────────────────────────────────── */

export const Route = createFileRoute("/")({
  head: () =>
    createPageHead({
      title: SITE_TITLE,
      description: SITE_DESCRIPTION,
      url: `${SITE_URL}/`,
      extraMeta: [
        { name: "keywords", content: KEYWORDS },
      ],
    }),
  component: LandingPage,
});

function LandingPage() {
  const { t } = useTranslation();

  const rootRef = useRef<HTMLDivElement>(null);
  const pourquoiRef = useRef<HTMLElement>(null);

  const hasScrolled = useHasScrolled(rootRef);
  const isPourquoiOutOfView = useIsOutOfView(pourquoiRef);
  const [isIndicatorPressed, setIsIndicatorPressed] = useState(false);

  // L'indicateur n'est visible que si : pas encore scrollé ET section suivante hors écran
  const showIndicator = !hasScrolled && isPourquoiOutOfView;

  useSectionTracking({ sectionId: "hero" });
  useSectionTracking({ sectionId: "pourquoi" });
  useSectionTracking({ sectionId: "benefits" });
  useSectionTracking({ sectionId: "comparison" });
  useSectionTracking({ sectionId: "cta-final" });
  useSectionTracking({ sectionId: "footer" });

  const scrollToPourquoi = useCallback(() => {
    pourquoiRef.current?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
  }, []);

  const handleIndicatorClick = useCallback(() => {
    trackClick("scroll-indicator");
    scrollToPourquoi();
  }, [scrollToPourquoi]);

  const pressHandlers = {
    onPointerDown: () => setIsIndicatorPressed(true),
    onPointerUp: () => setIsIndicatorPressed(false),
    onPointerLeave: () => setIsIndicatorPressed(false),
    onPointerCancel: () => setIsIndicatorPressed(false),
  };

  const focusable = showIndicator ? 0 : -1;

  return (
    <div
      ref={rootRef}
      className="min-h-screen flex flex-col antialiased overflow-x-hidden selection:bg-teal selection:text-white relative"
    >
      {/* ─── Background Grid ─── */}
      <div
        className="pointer-events-none fixed inset-0 z-0 opacity-[0.02]"
        aria-hidden="true"
        style={{
          backgroundImage: `linear-gradient(to right, #e6dfd8 1px, transparent 1px), linear-gradient(to bottom, #e6dfd8 1px, transparent 1px)`,
          backgroundSize: "3.5rem 3.5rem",
        }}
      />

      {/* ─── Header ─── */}
      <Navbar />

      {/* ─── Hero ─── */}
      <main
        id="hero"
        className="flex-1 w-full max-w-6xl mx-auto px-6 sm:px-8 py-[80px] flex flex-col items-center text-center relative z-10 bg-[#faf9f5]"
      >
        <div className="flex flex-col items-center space-y-6 max-w-3xl mb-12">
          <h1 className="font-body text-[2rem] sm:text-4xl lg:text-[3rem] font-medium tracking-[-0.02em] leading-[1.1] text-[#141413]">
            {t("hero.title")}
          </h1>

          <p className="text-[17px] sm:text-[18px] text-[#3d3d3a] max-w-2xl leading-[1.47] tracking-[-0.01em]">
            {t("hero.subtitle")}
          </p>

          <div className="flex items-center gap-3 mt-2">
            <CtaButton
              href={DEMO_URL}
              onClick={() => trackClick("hero")}
              className="px-8 py-3"
            >
              {t("hero.cta")}
            </CtaButton>
          </div>
        </div>

        {/* Aperçu produit + indicateur de scroll */}
        <div className="w-full max-w-5xl relative mx-auto mb-[-60px] sm:mb-[-80px] z-20">
          <div className="kanban-wrapper relative w-full rounded-xl overflow-hidden p-[1px] border border-[#e6dfd8] bg-white shadow-[0_20px_50px_rgba(0,0,0,0.08)]">
            <img
              src="/preview-prod.png"
              alt="NuxiPro Production Preview"
              decoding="async"
              fetchPriority="high"
              draggable={false}
              className="w-full h-auto block object-cover [image-rendering:-webkit-optimize-contrast]"
            />

            {/* Dégradé bas de l'image : lié à l'état du scroll */}
            <div
              aria-hidden="true"
              className={`absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#faf9f5] via-[#faf9f5]/90 to-transparent pointer-events-none transition-opacity duration-700 ease-out motion-reduce:transition-none ${
                showIndicator ? "opacity-100" : "opacity-0"
              }`}
            />

            {/* Indicateur de scroll : translation + opacité + flou dynamique */}
            <div
              aria-hidden={!showIndicator}
              className={`absolute inset-x-0 bottom-6 flex flex-col items-center z-30 transition-all duration-700 ease-out motion-reduce:transition-none ${
                showIndicator
                  ? "opacity-100 translate-y-0 blur-0 scale-100"
                  : "opacity-0 translate-y-6 blur-[4px] scale-95 pointer-events-none"
              }`}
            >
              <button
                type="button"
                tabIndex={focusable}
                onClick={handleIndicatorClick}
                className="scroll-tooltip relative mb-3 px-4 py-2 bg-[#efe9de] border border-[#e6dfd8] rounded-lg text-sm text-[#57534e] transition-all duration-150 cursor-pointer hover:bg-[#e8e0d2] hover:border-[#d6cec3] shadow-sm"
              >
                <span>{t("scroll.tooltip")}</span>
                <div className="absolute left-1/2 -translate-x-1/2 -bottom-1.5 w-3 h-3 bg-[#efe9de] border-r border-b border-[#e6dfd8] rotate-45" />
              </button>

              <button
                type="button"
                tabIndex={focusable}
                onClick={handleIndicatorClick}
                {...pressHandlers}
                aria-label={t("scroll.tooltip")}
                className={`scroll-indicator w-10 h-10 rounded-full bg-white border border-[#e6dfd8] flex items-center justify-center text-[#57534e] hover:text-[#44403c] hover:border-[#d6cec3] transition-colors cursor-pointer shadow-sm ${
                  isIndicatorPressed ? "scroll-indicator-pressed" : ""
                }`}
              >
                <ScrollChevron />
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* ─── Zone histoire : Pourquoi + Bénéfices ─── */}
      <section
        ref={pourquoiRef}
        id="histoire"
        className="w-full bg-[#faf9f5] border-y border-[#e6dfd8] py-[80px] relative z-10"
      >
        <FadeIn>
          <div
            id="pourquoi"
            className="w-full max-w-6xl mx-auto px-6 sm:px-8 grid grid-cols-1 md:grid-cols-[1fr_1.6fr] gap-8 md:gap-16"
          >
            <div>
              <h2 className="font-heading text-[34px] font-semibold tracking-[-0.02em] leading-[1.1] text-[#141413] md:sticky md:top-24">
                {t("pourquoi.label")}
              </h2>
            </div>
            <div className="space-y-6 text-[17px] leading-[1.47] tracking-[-0.01em] text-[#3d3d3a] max-w-[720px]">
              <p>{t("pourquoi.p1")}</p>
              <p>{t("pourquoi.p2")}</p>
              <p>{t("pourquoi.p3")}</p>
            </div>
          </div>
        </FadeIn>

        <div
          aria-hidden="true"
          className="w-full max-w-6xl mx-auto px-6 sm:px-8"
        >
          <div className="h-px bg-[#e6dfd8] my-[64px]" />
        </div>

        <FadeIn delay={100}>
          <div
            id="benefits"
            className="w-full max-w-6xl mx-auto px-6 sm:px-8 grid grid-cols-1 md:grid-cols-[1fr_1.6fr] gap-8 md:gap-16 items-start"
          >
            <div>
              <h2 className="font-body text-[34px] font-medium tracking-[-0.02em] leading-[1.1] text-[#141413] md:sticky md:top-24 text-left">
                {t("benefits.title")}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {BENEFITS.map(({ title, text }, i) => (
                <div
                  key={title}
                  className={`bg-white border border-hairline rounded-xl p-6 flex flex-col ${
                    i === BENEFITS.length - 1 ? "sm:col-span-2" : ""
                  }`}
                >
                  <h3 className="font-medium text-ink text-[17px] tracking-[-0.01em] mb-2">
                    {t(title)}
                  </h3>
                  <p className="text-body text-[17px] leading-[1.47] tracking-[-0.01em] flex-1">
                    {t(text)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </FadeIn>
      </section>

      {/* ─── CTA + Waitlist ─── */}
      <section
        id="cta-final"
        className="w-full max-w-3xl mx-auto px-6 py-16 sm:py-24 relative z-10"
      >
        <FadeIn>
          <Waitlist />
        </FadeIn>
      </section>

      <Footer />
    </div>
  );
}
