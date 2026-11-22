import type { PostHog } from "posthog-js";

type Props = Record<string, unknown>;

const MAX_QUEUE = 50;

let client: PostHog | null = null;
let started = false;
let failed = false;
const queue: Array<[string, Props]> = [];

export function initAnalytics() {
  if (typeof window === "undefined" || started) return;
  started = true;

  const token = import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN as string | undefined;
  const host = import.meta.env.VITE_PUBLIC_POSTHOG_HOST as string | undefined;

  if (!token) {
    failed = true;
    if (import.meta.env.DEV) {
      console.error(
        "VITE_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured.",
      );
    }
    return;
  }

  import("posthog-js")
    .then(({ default: posthog }) => {
      posthog.init(token, {
        api_host: "/nuxi-data/x",
        ui_host: host || "https://eu.posthog.com",
        defaults: "2026-06-25",
        // Cookieless server hash mode: identity = server-side hash of IP +
        // daily salt. Zero cookies, zero browser storage → no consent banner
        // required (GDPR/ePrivacy). Requires "Cookieless server hash mode"
        // enabled in PostHog Project Settings → Web analytics.
        cookieless_mode: "always",
        persistence: "memory",
        person_profiles: "never",
        respect_dnt: true,
        capture_exceptions: true,
        disable_session_recording: true,
        debug: false,
      });
      client = posthog;
      for (const [event, props] of queue.splice(0)) posthog.capture(event, props);
    })
    .catch(() => {
      failed = true;
      queue.length = 0;
    });
}

// Les events émis avant la fin du chargement de PostHog sont mis en attente, puis envoyés.
export function track(event: string, props: Props = {}) {
  if (client) {
    client.capture(event, props);
    return;
  }
  if (failed || queue.length >= MAX_QUEUE) return;
  queue.push([event, props]);
}
