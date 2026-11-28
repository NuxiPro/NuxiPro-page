import { type FormEvent, useState } from "react";
import { useTranslation } from "../i18n";

interface ApiErrorResponse {
  error?: string;
  message?: string;
}

const LS_KEY = "newsletter-ts";
const RATE_MS = 60_000;

function isValidEmail(v: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

export function Waitlist() {
  const { t } = useTranslation();
  const [loading, setLoading] = useState<boolean>(false);
  const [success, setSuccess] = useState<boolean>(false);
  const [submittedEmail, setSubmittedEmail] = useState<string>("");
  const [errorText, setErrorText] = useState<string>("");
  const [debugInfo, setDebugInfo] = useState<{
    endpoint: string;
    payload: { email: string; userGroup: string } | null;
    status: number | null;
    ok: boolean | null;
    body: string;
  }>({ endpoint: "", payload: null, status: null, ok: null, body: "" });

  const getEndpoint = (): string => {
    const env = import.meta.env as Record<string, string | undefined>;
    const baseUrl = (env.PUBLIC_API_URL ?? env.VITE_PUBLIC_API_URL ?? env.VITE_API_URL ?? "")
      .trim()
      .replace(/\/+$/, "");
    return baseUrl ? `${baseUrl}/api/subscribe` : "/api/subscribe";
  };

  const handleReset = (): void => {
    setSuccess(false);
    setSubmittedEmail("");
    setErrorText("");
    setLoading(false);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    if (loading) return;

    const form: HTMLFormElement = e.currentTarget;
    const fd = new FormData(form);
    const website: string = String(fd.get("website") ?? "").trim();
    if (website) return;

    const prev = localStorage.getItem(LS_KEY);
    if (prev && Date.now() - Number(prev) < RATE_MS) {
      setErrorText(t("waitlist.errors.rateLimit"));
      return;
    }

    const email: string = String(fd.get("email") ?? "")
      .trim()
      .toLowerCase();
    if (!email || !isValidEmail(email)) {
      setErrorText(t("waitlist.errors.invalidEmail"));
      return;
    }

    const endpoint = getEndpoint();
    const payload: { email: string; userGroup: "Landing" } = { email, userGroup: "Landing" };
    setLoading(true);
    setErrorText("");
    setDebugInfo({ endpoint, payload, status: null, ok: null, body: "" });

    try {
      localStorage.setItem(LS_KEY, Date.now().toString());
    } catch {
      // ignore
    }

    // Optimistic-like : on masque le form et on prépare le succès, rollback si erreur
    setSuccess(true);
    setSubmittedEmail(email);

    const autoResetTimer: number = window.setTimeout(() => {
      handleReset();
      form.reset();
    }, 3000);

    try {
      const res: Response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      let bodyText = "";
      let backendMessage: string | undefined;
      try {
        const raw = await res.clone().text();
        bodyText = raw;
        const data = JSON.parse(raw) as ApiErrorResponse;
        backendMessage = data.error ?? data.message;
      } catch {
        // non-JSON
      }

      const isHtml =
        res.headers.get("content-type")?.includes("text/html") || bodyText.trim().startsWith("<");

      setDebugInfo({
        endpoint,
        payload,
        status: res.status,
        ok: res.ok && !isHtml,
        body: bodyText || (res.ok ? "OK" : ""),
      });

      if (!res.ok || isHtml) {
        const fallback =
          backendMessage ||
          (isHtml ? `Service temporairement indisponible (${res.status})` : "") ||
          (bodyText ? bodyText.slice(0, 160) : "") ||
          `Erreur ${res.status}` ||
          t("waitlist.errors.unknown");
        throw new Error(fallback);
      }

      form.reset();
    } catch (err: unknown) {
      window.clearTimeout(autoResetTimer);
      setSuccess(false);
      const msg: string = err instanceof Error ? err.message : t("waitlist.errors.network");
      setErrorText(msg);
      setDebugInfo((prev) => (prev.status === null ? { ...prev, body: msg, ok: false } : prev));
    } finally {
      setLoading(false);
    }
  };

  const renderSuccess = () => (
    <div
      className="mx-auto flex max-w-[420px] flex-col items-center gap-3 rounded-2xl border border-hairline bg-white px-6 py-8 text-center shadow-[0_4px_16px_rgba(20,20,19,0.04)] animate-[fadeIn_0.35s_ease]"
      role="status"
      aria-live="polite"
    >
      <span className="grid h-12 w-12 place-items-center rounded-full bg-emerald-500 text-white text-xl shadow-[0_2px_8px_rgba(16,185,129,0.3)] ring-4 ring-emerald-500/10">
        ✓
      </span>
      <h3 className="font-heading text-[1.05rem] font-medium text-ink">
        {t("waitlist.success.title")}
      </h3>
      <p className="max-w-[32ch] text-sm leading-relaxed text-muted">
        {t("waitlist.success.detail")}{" "}
        <span className="font-medium text-ink break-all">{submittedEmail}</span>
      </p>
      <button
        type="button"
        onClick={handleReset}
        className="mt-1 text-xs font-medium text-muted-3 underline underline-offset-4 hover:text-muted-soft transition-colors"
      >
        {t("waitlist.success.retry")}
      </button>
    </div>
  );

  return (
    <div className="newsletter newsletter--centered">
      <header className="newsletter-header">
        <h3 className="newsletter-title">{t("waitlist.title")}</h3>
        <p className="newsletter-desc">{t("waitlist.desc")}</p>
      </header>

      <a href="https://demo.nuxipro.com" className="newsletter-demo-btn">
        {t("waitlist.demo")}
        <span aria-hidden className="arrow">
          →
        </span>
      </a>

      <div className="newsletter-divider">
        <span>{t("waitlist.or")}</span>
      </div>

      <section className="newsletter-signup" aria-labelledby="newsletter-signup-title">
        <div className="newsletter-signup-copy">
          <p className="newsletter-kicker">{t("waitlist.badge")}</p>
          <h4 id="newsletter-signup-title" className="newsletter-option-title">
            {t("waitlist.signupTitle")}
          </h4>
          <p className="newsletter-option-desc">{t("waitlist.signupDesc")}</p>
        </div>

        <div className="newsletter-signup-action">
          {success ? (
            renderSuccess()
          ) : (
            <form
              className="newsletter-form"
              id="newsletter-form"
              aria-labelledby="newsletter-signup-title"
              onSubmit={handleSubmit}
              noValidate
            >
              {!errorText ? (
                <>
                  <div className="newsletter-row">
                    <label htmlFor="newsletter-email" className="sr-only">
                      {t("waitlist.emailLabel")}
                    </label>
                    <input
                      type="email"
                      name="email"
                      id="newsletter-email"
                      placeholder={t("waitlist.placeholder")}
                      required
                      className="newsletter-input"
                      disabled={loading}
                    />
                    <button
                      type="submit"
                      className="newsletter-btn"
                      id="newsletter-btn"
                      disabled={loading}
                    >
                      {loading ? t("waitlist.buttonLoading") : t("waitlist.button")}
                    </button>
                  </div>
                  <p className="newsletter-disclaimer">{t("waitlist.microCopy")}</p>
                </>
              ) : null}

              <div aria-hidden="true" style={{ position: "absolute", left: "-9999px" }}>
                <input type="text" name="website" tabIndex={-1} autoComplete="off" />
              </div>
            </form>
          )}

          <div
            className="newsletter-error"
            id="newsletter-error"
            style={{ display: errorText ? "flex" : "none" }}
          >
            <p className="error-text" id="error-text">
              {errorText}
            </p>
            <button type="button" className="error-retry" id="error-retry" onClick={handleReset}>
              {t("waitlist.errorRetry")}
            </button>
          </div>
        </div>
      </section>

      {import.meta.env.DEV && (
        <details className="newsletter-debug">
          <summary>{t("waitlist.debug.title")}</summary>
          <div className="debug-body">
            <div>
              <strong>{t("waitlist.debug.endpoint")}</strong> {debugInfo.endpoint || "—"}
            </div>
            <div>
              <strong>{t("waitlist.debug.payload")}</strong>{" "}
              {debugInfo.payload ? JSON.stringify(debugInfo.payload) : "—"}
            </div>
            <div>
              <strong>{t("waitlist.debug.status")}</strong> {debugInfo.status ?? "—"}{" "}
              {debugInfo.ok ? "(OK)" : debugInfo.ok === false ? "(ERR)" : ""}
            </div>
            <div>
              <strong>{t("waitlist.debug.response")}</strong>{" "}
              <span className="break-all whitespace-pre-wrap">{debugInfo.body || "—"}</span>
            </div>
            <div className="debug-actions">
              <button
                type="button"
                onClick={() => {
                  setSubmittedEmail("contact@nuxipro.com");
                  setSuccess(true);
                  setErrorText("");
                  setDebugInfo({
                    endpoint: getEndpoint(),
                    payload: { email: "demo@nuxipro.com", userGroup: "Landing" },
                    status: 200,
                    ok: true,
                    body: JSON.stringify({ ok: true, simulated: true }),
                  });
                }}
              >
                {t("waitlist.debug.simulateSuccess")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSuccess(false);
                  setErrorText(t("waitlist.errors.simulated"));
                  setDebugInfo({
                    endpoint: getEndpoint(),
                    payload: { email: "error@nuxipro.com", userGroup: "Landing" },
                    status: 500,
                    ok: false,
                    body: JSON.stringify({ error: "Simulated" }),
                  });
                }}
              >
                {t("waitlist.debug.simulateError")}
              </button>
            </div>
          </div>
        </details>
      )}

      <style>{css}</style>
    </div>
  );
}

const css = `
  .newsletter {
    position: relative;
    margin: 0 auto;
    width: 100%;
    max-width: 760px;
    padding: 2.25rem 2.5rem;
    border-radius: 26px;
    background: var(--color-surface-card, #efe9de);
    border: 1px solid var(--color-hairline, #e6dfd8);
    text-align: center;
  }
  .newsletter-header { max-width: 620px; margin: 0 auto 1.25rem; }
  .newsletter-title {
    margin: 0;
    font-family: var(--font-heading, Inter, sans-serif);
    font-size: 1.7rem;
    font-weight: 650;
    letter-spacing: -0.025em;
    color: var(--color-ink, #141413);
    line-height: 1.2;
  }
  .newsletter-desc {
    margin: 0.55rem auto 0;
    max-width: 54ch;
    font-size: 1rem;
    line-height: 1.6;
    color: var(--color-body, #3d3d3a);
  }
  .newsletter-divider {
    display: flex;
    align-items: center;
    gap: 0.9rem;
    margin: 1.6rem 0 1.35rem;
    color: var(--color-muted, #6c6a64);
    font-size: 0.8rem;
  }
  .newsletter-divider::before,
  .newsletter-divider::after {
    content: "";
    height: 1px;
    flex: 1;
    background: var(--color-hairline, #e6dfd8);
  }
  .newsletter-signup {
    display: grid;
    grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
    align-items: center;
    gap: 1.5rem;
    text-align: left;
  }
  .newsletter-kicker {
    margin: 0 0 0.75rem;
    color: var(--color-teal, #0f766e);
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.1em;
    line-height: 1.4;
    text-transform: uppercase;
  }
  .newsletter-option-title {
    margin: 0;
    color: var(--color-ink, #141413);
    font-size: 1.2rem;
    font-weight: 650;
    letter-spacing: -0.02em;
    line-height: 1.3;
  }
  .newsletter-option-desc {
    margin: 0.5rem 0 0;
    color: var(--color-body, #3d3d3a);
    font-size: 0.9rem;
    line-height: 1.55;
  }
  .newsletter-signup-action { min-width: 0; }
  .newsletter-form { display: flex; width: 100%; flex-direction: column; align-items: stretch; gap: 0.5rem; }
  .newsletter-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 0.55rem;
    width: 100%;
  }
  .newsletter-input {
    width: 100%;
    min-height: 48px;
    padding: 0.75rem 0.9rem;
    color: var(--color-ink, #141413);
    background: #fff;
    border: 1px solid var(--color-hairline-strong, #d6cec3);
    border-radius: 11px;
    outline: none;
    transition: border-color 0.15s, box-shadow 0.15s;
  }
  .newsletter-input::placeholder { color: var(--color-muted, #6c6a64); }
  .newsletter-input:focus { border-color: var(--color-teal, #0f766e); box-shadow: 0 0 0 3px rgba(15, 118, 110, 0.14); }
  .newsletter-btn {
    min-height: 48px;
    padding: 0.75rem 1rem;
    font-size: 0.95rem;
    font-weight: 600;
    color: var(--color-teal, #0f766e);
    background: #fff;
    border: 1px solid rgba(15, 118, 110, 0.45);
    border-radius: 11px;
    cursor: pointer;
    white-space: nowrap;
    transition: background 0.15s, border-color 0.15s, transform 0.15s;
  }
  .newsletter-btn:hover { background: #f3faf8; border-color: var(--color-teal, #0f766e); }
  .newsletter-btn:active { transform: scale(0.98); }
  .newsletter-btn:disabled { opacity: 0.5; cursor: not-allowed; }
  .newsletter-disclaimer {
    margin: 0.15rem 0 0;
    font-size: 0.8rem;
    line-height: 1.45;
    color: var(--color-muted, #6c6a64);
  }
  .newsletter-demo-btn {
    display: flex;
    width: fit-content;
    min-width: 260px;
    max-width: 100%;
    min-height: 52px;
    align-items: center;
    justify-content: center;
    gap: 0.35rem;
    padding: 0.75rem 1.25rem;
    font-size: 0.95rem;
    font-weight: 600;
    color: #fff;
    background: var(--color-teal, #0f766e);
    border: 1px solid var(--color-teal, #0f766e);
    border-radius: 12px;
    text-decoration: none;
    box-shadow: 0 3px 12px rgba(15, 118, 110, 0.16);
    transition: background 0.15s, box-shadow 0.15s, transform 0.15s;
    margin: 0 auto;
  }
  .newsletter-demo-btn:hover { background: #0b625b; box-shadow: 0 6px 18px rgba(15, 118, 110, 0.22); transform: translateY(-1px); }
  .newsletter-demo-btn:focus-visible { outline: 2px solid var(--color-teal, #0f766e); outline-offset: 3px; }
  .newsletter-demo-btn .arrow { transition: transform 0.15s; }
  .newsletter-demo-btn:hover .arrow { transform: translateX(4px); }
  .newsletter-success {
    display: none;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    padding: 0.5rem 0;
  }
  .success-check { font-size: 1.25rem; color: rgb(34, 197, 94); }
  .success-text { margin: 0; font-weight: 600; color: var(--sl-color-white, var(--color-ink)); }
  .newsletter-error {
    display: none;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    padding: 0.5rem 0;
  }
  .error-text { margin: 0; font-size: 0.85rem; color: rgb(239, 68, 68); }
  .error-retry {
    padding: 0;
    font-size: 0.85rem;
    color: var(--color-teal, #0f766e);
    background: none;
    border: none;
    cursor: pointer;
    text-decoration: underline;
  }
  .newsletter-debug { margin-top: 1.5rem; text-align: left; border: 1px dashed rgba(0,0,0,0.1); border-radius: 12px; padding: 0.75rem; background: rgba(255,255,255,0.6); }
  .newsletter-debug summary { cursor: pointer; font-size: 0.75rem; font-weight: 600; color: var(--color-muted-soft); }
  .debug-body { margin-top: 0.6rem; font-family: ui-monospace, monospace; font-size: 11px; line-height: 1.5; word-break: break-all; }
  .debug-actions { display: flex; gap: 0.5rem; margin-top: 0.5rem; }
  .debug-actions button { padding: 0.25rem 0.6rem; font-size: 11px; border-radius: 8px; border: 1px solid var(--color-hairline); background: #fff; cursor: pointer; }
  @media (max-width: 720px) {
    .newsletter { padding: 1.75rem 1.25rem; }
    .newsletter-signup { grid-template-columns: 1fr; gap: 1rem; }
    .newsletter-row { grid-template-columns: 1fr; }
    .newsletter-btn { width: 100%; }
    .newsletter-title { font-size: 1.5rem; }
  }
  @keyframes fadeIn { from { opacity:0; transform: translateY(6px)} to { opacity:1; transform: translateY(0)} }
`;
