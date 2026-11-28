import { ExternalLink } from "lucide-react";
import { trackClick } from "../hooks/useSectionTracking";
import { useTranslation } from "../i18n";

interface FooterLink {
  label: string;
  href: string;
  event: string;
  external?: boolean;
}

const FOOTER_GROUPS: { title: string; links: FooterLink[] }[] = [
  {
    title: "footer.project",
    links: [
      {
        label: "footer.core",
        href: "https://app.nuxipro.com",
        event: "footer-core",
        external: true,
      },
      {
        label: "footer.demo",
        href: "https://demo.nuxipro.com",
        event: "footer-demo",
        external: true,
      },
    ],
  },
  {
    title: "footer.resources",
    links: [
      {
        label: "footer.blog",
        href: "https://center.nuxipro.com/blog/introducing-nuxipro/",
        event: "footer-blog",
        external: true,
      },
      {
        label: "footer.docs",
        href: "https://center.nuxipro.com/guides/first-page/",
        event: "footer-docs",
        external: true,
      },
      {
        label: "footer.productHunt",
        href: "https://www.producthunt.com/products/nuxipro",
        event: "footer-ph",
        external: true,
      },
      {
        label: "footer.contact",
        href: "/contact",
        event: "footer-contact",
      },
    ],
  },
  {
    title: "footer.legal.title",
    links: [
      {
        label: "footer.legalCenter",
        href: "/legal-center",
        event: "footer-legal-center",
      },
      {
        label: "legal.privacy.title",
        href: "/legal-center/privacy",
        event: "footer-privacy",
      },
      {
        label: "legal.cgu.title",
        href: "/legal-center/cgu",
        event: "footer-terms",
      },
      {
        label: "legal.cookies.title",
        href: "/legal-center/cookies",
        event: "footer-cookies",
      },
      {
        label: "legal.notices.title",
        href: "/legal-center/notices",
        event: "footer-notices",
      },
    ],
  },
];

export function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="relative z-10 border-t border-hairline bg-[#f5f0e8]/70">
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 py-12 sm:py-14 lg:grid-cols-4 lg:gap-x-10">
          <div className="col-span-2 flex flex-col items-start lg:col-span-1">
            <a
              href="/"
              aria-label={t("footer.home")}
              className="inline-flex items-center gap-2.5 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal"
            >
              <img src="/icon.svg" alt="" width="29" height="28" className="h-7 w-auto" />
              <img
                src="/text23.svg"
                alt="NuxiPro"
                width="67"
                height="18"
                className="h-4.5 w-auto"
              />
            </a>
            <p className="mt-4 max-w-xs text-[15px] leading-relaxed text-body">
              {t("footer.tagline")}
            </p>
            <a
              href="https://codeberg.org/NuxiPro/Core"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackClick("footer-codeberg-core")}
              className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl border border-hairline-strong bg-white px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-teal/40 hover:text-teal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
            >
              <span>{t("footer.orgButton")}</span>
              <ExternalLink aria-hidden="true" className="h-3.5 w-3.5 text-muted" />
            </a>
            <p className="mt-4 text-[13px] text-muted">{t("footer.author")}</p>
          </div>

          <nav
            aria-label={t("footer.navigation")}
            className="col-span-2 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 sm:gap-x-8 lg:col-span-3"
          >
            {FOOTER_GROUPS.map(({ title, links }) => (
              <section key={title}>
                <h2 className="mb-4 text-xs font-semibold tracking-[0.1em] text-muted uppercase">
                  {t(title)}
                </h2>
                <ul className="flex flex-col gap-2.5">
                  {links.map(({ label, href, event, external }) => (
                    <li key={href}>
                      <a
                        href={href}
                        target={external ? "_blank" : undefined}
                        rel={external ? "noopener noreferrer" : undefined}
                        onClick={() => trackClick(event)}
                        className="group inline-flex min-h-7 items-center gap-1.5 rounded-sm text-[14px] leading-5 text-body transition-colors hover:text-teal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
                      >
                        <span>{t(label)}</span>
                        {external && (
                          <ExternalLink
                            aria-hidden="true"
                            className="h-3 w-3 shrink-0 text-muted opacity-60 transition-opacity group-hover:opacity-100"
                          />
                        )}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </nav>
        </div>

        <div className="border-t border-hairline py-5">
          <p className="text-[13px] leading-relaxed text-muted">{t("footer.copyright")}</p>
        </div>
      </div>
    </footer>
  );
}
