import { useEffect } from "react";
import { track } from "../config/analytics";

const isDev = import.meta.env.DEV;
const THRESHOLDS = Array.from({ length: 21 }, (_, i) => i / 20);

interface UseSectionTrackingOptions {
  sectionId: string;
  threshold?: number;
}

export function useSectionTracking({ sectionId, threshold = 0.5 }: UseSectionTrackingOptions) {
  useEffect(() => {
    if (isDev || typeof IntersectionObserver === "undefined") return;

    const el = document.getElementById(sectionId);
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;

          // Une section plus haute que l'écran ne peut jamais être visible à 50 %.
          // On compare donc à la plus petite des deux hauteurs (section ou écran).
          const reference = Math.min(entry.boundingClientRect.height, window.innerHeight);
          if (entry.intersectionRect.height + 1 < reference * threshold) continue;

          track("section_view", { section: sectionId });
          observer.disconnect();
          return;
        }
      },
      { threshold: THRESHOLDS },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [sectionId, threshold]);
}

export function trackClick(location: string) {
  if (isDev) return;
  track("cta_click", { location });
}
