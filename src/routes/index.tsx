import { createFileRoute } from "@tanstack/react-router";
import { Archive, Clock, Gauge, LayoutDashboard, ShieldCheck } from "lucide-react";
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
  { title: "benefits.1.title", text: "benefits.1.text", Icon: Archive },
  { title: "benefits.2.title", text: "benefits.2.text", Icon: Gauge },
  { title: "benefits.3.title", text: "benefits.3.text", Icon: Clock },
  { title: "benefits.4.title", text: "benefits.4.text", Icon: LayoutDashboard },
  { title: "benefits.5.title", text: "benefits.5.text", Icon: ShieldCheck },
] as const;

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
          <p className="mb-3 flex flex-wrap items-center justify-center gap-x-2 text-xs text-muted">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-teal" />
            <span className="font-medium text-ink">{t("hero.productionPreview")}</span>
            <span aria-hidden="true">·</span>
            <span>{t("hero.productionStatus")}</span>
          </p>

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
          </div>
        </div>

        {/* Indicateur unique, fixé à l’écran pour rester visible même si l’aperçu est long */}
        <div
          aria-hidden={!showIndicator}
          className={`fixed inset-x-0 bottom-5 z-40 flex justify-center transition-all duration-500 ease-out motion-reduce:transition-none ${
            showIndicator
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-3 pointer-events-none"
          }`}
        >
          <button
            type="button"
            tabIndex={focusable}
            onClick={handleIndicatorClick}
            {...pressHandlers}
            aria-label={t("scroll.tooltip")}
            aria-controls="histoire"
            className={`scroll-indicator inline-flex min-h-12 items-center gap-3 rounded-full border border-[#d6cec3] bg-[#faf9f5]/95 px-6 py-3 text-sm font-medium text-[#44403c] shadow-[0_4px_14px_rgba(20,20,19,0.12)] ring-1 ring-white/80 transition-colors hover:border-[#c7beb2] hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal motion-reduce:transition-none ${
              isIndicatorPressed ? "scroll-indicator-pressed" : ""
            }`}
          >
            <span>{t("scroll.tooltip")}</span>
            <span className="text-teal">
              <ScrollChevron />
            </span>
          </button>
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              {BENEFITS.map(({ title, text, Icon }, i) => {
                const isLastBenefit = i === BENEFITS.length - 1;

                return (
                  <div
                    key={title}
                    className={`flex min-h-[190px] flex-col rounded-2xl border border-hairline bg-white p-6 sm:p-7 ${
                      isLastBenefit
                        ? "sm:col-span-2 sm:min-h-[150px] sm:flex-row sm:items-center sm:gap-7 sm:bg-[#f5f0e8]/45"
                        : ""
                    }`}
                  >
                    <div
                      className={`mb-5 flex items-center justify-between ${
                        isLastBenefit
                          ? "sm:mb-0 sm:w-12 sm:flex-col sm:items-start sm:gap-2"
                          : ""
                      }`}
                    >
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f5f0e8] text-teal">
                        <Icon aria-hidden="true" className="h-5 w-5" strokeWidth={1.75} />
                      </span>
                      <span
                        aria-hidden="true"
                        className="font-mono text-[11px] tracking-[0.12em] text-muted-3"
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <div className="flex-1">
                      <h3 className="mb-2 text-[17px] font-semibold leading-snug tracking-[-0.015em] text-ink">
                        {t(title)}
                      </h3>
                      <p className="text-base leading-[1.55] tracking-[-0.005em] text-body">
                        {t(text)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </FadeIn>
      </section>

      {/* ─── CTA + Waitlist ─── */}
      <section
        id="cta-final"
        className="w-full max-w-5xl mx-auto px-6 py-16 sm:py-24 relative z-10"
      >
        <FadeIn>
          <Waitlist />
        </FadeIn>
      </section>

      <Footer />
    </div>
  );
}
