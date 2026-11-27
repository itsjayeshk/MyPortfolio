type Plausible = (event: string, opts?: { props?: Record<string, string | number | boolean> }) => void;

/**
 * Privacy-friendly custom events. Does nothing unless NEXT_PUBLIC_PLAUSIBLE_DOMAIN is set
 * (Plausible uses no cookies and stores no personal data).
 */
export function track(event: string, props?: Record<string, string | number | boolean>) {
  if (typeof window === "undefined") return;
  const p = (window as unknown as { plausible?: Plausible }).plausible;
  if (typeof p === "function") p(event, props ? { props } : undefined);
}
