"use client";

export interface StoredAdAttribution {
  refCode: string;
  gclid?: string;
  gbraid?: string;
  wbraid?: string;
  fbclid?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  landingUrl?: string;
  capturedAt: number;
  synced?: boolean;
}

const STORAGE_KEY = "yucelavize-ad-attribution";
const CONSENT_KEY = "yucelavize-cookie-consent";
const MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000; // 90 days (Google Ads gclid window)
const CODE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

// Held only in page memory until the user grants cookie consent
let pendingMemoryAttribution: Omit<StoredAdAttribution, "refCode" | "capturedAt"> | null =
  null;

function hasAdConsent(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(CONSENT_KEY) === "granted";
  } catch {
    return false;
  }
}

function generateRefCode(): string {
  const bytes = new Uint8Array(4);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 4; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return `YA-${suffix}`;
}

function readCookieValue(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : undefined;
}

function extractGclCookieId(cookieName: string): string | undefined {
  const raw = readCookieValue(cookieName);
  if (!raw) return undefined;
  // Format: GCL.<timestamp>.<click_id>
  const parts = raw.split(".");
  if (parts.length >= 3 && parts[0] === "GCL") {
    return parts.slice(2).join(".") || undefined;
  }
  return undefined;
}

function readRawStoredAttribution(): StoredAdAttribution | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredAdAttribution;
    if (!parsed?.refCode || !parsed?.capturedAt) return null;
    if (Date.now() - parsed.capturedAt > MAX_AGE_MS) {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function saveStoredAttribution(record: StoredAdAttribution) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage quota errors
  }
}

function syncAttributionToServer(record: StoredAdAttribution) {
  if (record.synced) return;
  fetch("/api/attribution", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      refCode: record.refCode,
      gclid: record.gclid,
      gbraid: record.gbraid,
      wbraid: record.wbraid,
      fbclid: record.fbclid,
      utmSource: record.utmSource,
      utmMedium: record.utmMedium,
      utmCampaign: record.utmCampaign,
      landingUrl: record.landingUrl,
    }),
    keepalive: true,
  })
    .then((res) => {
      if (res.ok) {
        saveStoredAttribution({ ...record, synced: true });
      }
    })
    .catch(() => {
      // Retry will happen on next navigation/capture
    });
}

/**
 * Captures click IDs (gclid, gbraid, wbraid, fbclid) and UTM parameters.
 * Strictly respects cookie consent: stores & syncs to Supabase only when
 * `yucelavize-cookie-consent === 'granted'`.
 */
export function captureAndPersistAdAttribution(): StoredAdAttribution | null {
  if (typeof window === "undefined") return null;

  const params = new URLSearchParams(window.location.search);
  const urlGclid = params.get("gclid")?.trim() || undefined;
  const urlGbraid = params.get("gbraid")?.trim() || undefined;
  const urlWbraid = params.get("wbraid")?.trim() || undefined;
  const urlFbclid = params.get("fbclid")?.trim() || undefined;
  const urlUtmSource = params.get("utm_source")?.trim() || undefined;
  const urlUtmMedium = params.get("utm_medium")?.trim() || undefined;
  const urlUtmCampaign = params.get("utm_campaign")?.trim() || undefined;

  const hasUrlParams = Boolean(
    urlGclid || urlGbraid || urlWbraid || urlFbclid || urlUtmSource
  );

  if (hasUrlParams) {
    pendingMemoryAttribution = {
      gclid: urlGclid,
      gbraid: urlGbraid,
      wbraid: urlWbraid,
      fbclid: urlFbclid,
      utmSource: urlUtmSource,
      utmMedium: urlUtmMedium,
      utmCampaign: urlUtmCampaign,
      landingUrl: window.location.pathname,
    };
  }

  // Respect consent: never persist or send attribution before explicit consent
  if (!hasAdConsent()) {
    return null;
  }

  const cookieGclid = extractGclCookieId("_gcl_aw");
  const cookieGbraid = extractGclCookieId("_gcl_gb");
  const existing = readRawStoredAttribution();

  const incomingGclid =
    urlGclid || pendingMemoryAttribution?.gclid || cookieGclid;
  const incomingGbraid =
    urlGbraid || pendingMemoryAttribution?.gbraid || cookieGbraid;
  const incomingWbraid = urlWbraid || pendingMemoryAttribution?.wbraid;
  const incomingFbclid = urlFbclid || pendingMemoryAttribution?.fbclid;
  const incomingUtmSource = urlUtmSource || pendingMemoryAttribution?.utmSource;
  const incomingUtmMedium = urlUtmMedium || pendingMemoryAttribution?.utmMedium;
  const incomingUtmCampaign =
    urlUtmCampaign || pendingMemoryAttribution?.utmCampaign;
  const incomingLandingUrl =
    pendingMemoryAttribution?.landingUrl || window.location.pathname;

  const hasIncomingSignal = Boolean(
    incomingGclid ||
      incomingGbraid ||
      incomingWbraid ||
      incomingFbclid ||
      incomingUtmSource
  );

  if (!hasIncomingSignal) {
    if (existing && !existing.synced) {
      syncAttributionToServer(existing);
    }
    return existing;
  }

  const isSameClick =
    existing &&
    existing.gclid === incomingGclid &&
    existing.gbraid === incomingGbraid &&
    existing.wbraid === incomingWbraid &&
    existing.fbclid === incomingFbclid &&
    existing.utmSource === incomingUtmSource;

  if (isSameClick && existing) {
    if (!existing.synced) {
      syncAttributionToServer(existing);
    }
    pendingMemoryAttribution = null;
    return existing;
  }

  const nextRecord: StoredAdAttribution = {
    refCode: generateRefCode(),
    gclid: incomingGclid,
    gbraid: incomingGbraid,
    wbraid: incomingWbraid,
    fbclid: incomingFbclid,
    utmSource: incomingUtmSource,
    utmMedium: incomingUtmMedium,
    utmCampaign: incomingUtmCampaign,
    landingUrl: incomingLandingUrl,
    capturedAt: Date.now(),
    synced: false,
  };

  pendingMemoryAttribution = null;
  saveStoredAttribution(nextRecord);
  syncAttributionToServer(nextRecord);
  return nextRecord;
}

export function getStoredAdAttribution(): StoredAdAttribution | null {
  if (!hasAdConsent()) return null;
  return readRawStoredAttribution();
}

export function getActiveAdRefCode(): string | null {
  const attr = getStoredAdAttribution();
  if (!attr?.refCode) return null;
  if (
    !attr.gclid &&
    !attr.gbraid &&
    !attr.wbraid &&
    !attr.fbclid &&
    !attr.utmSource
  ) {
    return null;
  }
  return attr.refCode;
}

export function appendRefToWhatsAppMessage(message: string): string {
  const refCode = getActiveAdRefCode();
  if (!refCode || message.includes(`[Ref: ${refCode}]`)) {
    return message;
  }
  return `${message} [Ref: ${refCode}]`;
}

export function decorateWhatsAppHref(href: string): string {
  const refCode = getActiveAdRefCode();
  if (!refCode) return href;

  try {
    const url = new URL(href);
    const currentText = url.searchParams.get("text") || "";
    if (currentText.includes("[Ref:")) {
      return href;
    }
    const nextText = currentText
      ? `${currentText} [Ref: ${refCode}]`
      : `Merhaba, bilgi almak istiyorum. [Ref: ${refCode}]`;
    url.searchParams.set("text", nextText);
    return url.toString();
  } catch {
    return href;
  }
}
