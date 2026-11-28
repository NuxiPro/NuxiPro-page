import { Link } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";
import { IconCodeberg } from "./svg-icon";
import { useTranslation } from "../i18n";

const DOCS_URL = "https://center.nuxipro.com/guides/first-page/";
const BLOG_URL = "https://center.nuxipro.com/blog/introducing-nuxipro/";
const CODEBERG_URL = "https://codeberg.org/NuxiPro/NuxiPro-Page";
const CLOUD_URL = "https://app.nuxipro.com";

const pill =
  "text-[13px] font-medium text-muted hover:text-ink hover:bg-surface-soft border border-hairline-strong transition-colors duration-150 px-3 py-1.5 rounded-lg";

export function Navbar() {
  const { t } = useTranslation();

  return (
    <nav className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md border-b border-hairline">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-3 flex items-center">
        {/* Logo — left */}
        <Link to="/" className="flex items-center gap-2.5">
          <img src="/icon.svg" alt="" width="29" height="28" className="h-7 w-auto block" />
          <img
            src="/text23.svg"
            alt="NuxiPro"
            width="67"
            height="18"
            className="h-4.5 w-auto block"
          />
          <span className="text-[10px] font-semibold text-teal bg-teal/8 px-2 py-0.5 rounded-full tracking-wide uppercase">
            {t("nav.beta")}
          </span>
        </Link>

        {/* Center links — internal pages, then external resources */}
        <div className="flex-1 flex justify-center items-center gap-1">
          <Link to="/contact" className={pill}>
            {t("nav.contact")}
          </Link>

          <Link to="/faq" className={pill}>
            {t("nav.faq")}
          </Link>

          <span aria-hidden="true" className="hidden md:block w-px h-4 bg-hairline mx-1.5" />

          <a
            href={DOCS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={`${pill} hidden md:inline-flex items-center gap-1`}
          >
            {t("nav.docs")}
            <ExternalLink className="w-3 h-3 opacity-60" />
          </a>

          <a
            href={BLOG_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={`${pill} hidden md:inline-flex items-center gap-1`}
          >
            {t("nav.blog")}
            <ExternalLink className="w-3 h-3 opacity-60" />
          </a>
        </div>

        {/* Right buttons — Codeberg org + Cloud */}
        <div className="flex items-center gap-1">
          <a
            href={CODEBERG_URL}
            target="_blank"
            rel="noopener noreferrer"
            title={t("nav.codeTitle")}
            aria-label={t("nav.codeTitle")}
            className="hidden h-9 items-center gap-2 rounded-lg bg-ink px-3 text-[12px] font-semibold text-white transition-colors duration-150 hover:bg-teal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal md:inline-flex"
          >
            <span aria-hidden="true">
              <IconCodeberg className="h-4 w-4 rounded-sm" />
            </span>
            <span>{t("nav.codeberg")}</span>
          </a>

          <a
            href={CLOUD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={pill}
          >
            {t("nav.cloud")}
            <span className="ml-1.5 text-[9px] font-semibold text-amber bg-amber/10 px-1.5 py-0.5 rounded-full tracking-wide uppercase align-middle">
              {t("nav.dev")}
            </span>
          </a>
        </div>
      </div>
    </nav>
  );
}
