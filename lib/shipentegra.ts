/**
 * ShipEntegra Public API v4.0.4 Server Client
 * Base URL: https://publicapi.shipentegra.com/v1
 *
 * Strictly server-side — reads SHIPENTEGRA_CLIENT_ID and
 * SHIPENTEGRA_CLIENT_SECRET from process.env.
 */

const DEFAULT_API_URL = "https://publicapi.shipentegra.com/v1";

// Yucel Avize Istanbul Showroom default shipper address (ASCII-safe per OpenAPI regex)
export const YUCEL_AVIZE_SHIP_FROM = {
  name: "Yucel Avize",
  address1: "Kartaltepe Belediye Cd No 3",
  address2: "Kucukcekmece",
  city: "Istanbul",
  state: "Istanbul",
  zipCode: "34295",
  country: "TR",
  phone: "+90 543 154 34 57",
  email: "siparis@yucelavize.com",
};

export interface ShipEntegraCarrier {
  value: string;
  title: string;
  info?: {
    url?: string;
    specialService?: string | number;
  };
}

import { FALLBACK_TRY_RATES, getCountryByCode } from "@/lib/data/countries";

export interface ShipEntegraRateQuote {
  carrier: string;
  title: string;
  serviceType: "EXPRESS" | "ECO" | "ROAD";
  priceUsd: number;
  fuelUsd: number;
  additionalFeeUsd: number;
  additionalFeeDescription?: string;
  totalUsd: number;
  totalTry: number;
  totalEur: number;
  totalGbp: number;
  localAmount: number;
  localCurrency: string;
  localSymbol: string;
  estimatedDays: string;
  labelUrl?: string;
  specialService?: string | number;
}

export interface ShipEntegraPackageEstimate {
  width: number;
  height: number;
  length: number;
  weight: number;
  volumetricWeight: number;
  kgDesi: number;
  packageQuantity: number;
}

export interface ShipEntegraCargoActivity {
  date: string;
  event: string;
}

export interface ShipEntegraTrackingResult {
  status?: string;
  deliveryDate?: string;
  destinationCountry?: string;
  summary?: string;
  trackingNumber?: string;
  lastMileTrackingNumber?: string;
  lastMileCarrier?: string;
  activities: ShipEntegraCargoActivity[];
}

export interface ShipEntegraCreatedOrder {
  id: number;
  orderNumber?: string;
  currency?: string;
  status?: number;
  packages?: Array<{
    id: number;
    width: number;
    height: number;
    length: number;
    weight: number;
    kgDesi?: number;
    trackingNumber?: string | null;
  }>;
  products?: Array<{
    id: number;
    name: string;
    quantity: number;
    unitPrice: number;
    hsCode?: string;
    sku?: string;
  }>;
}

export interface ShipEntegraLabelResult {
  success: boolean;
  orderId: number;
  message: string;
  label?: string;
  invoice?: string;
  trackingNumber?: string;
  serviceType?: string;
  shipEntegraLabel?: string;
  warning?: string;
  seOrderId?: number;
}

interface TokenCache {
  token: string;
  expiresAt: number;
}

interface SimpleCache<T> {
  data: T;
  expiresAt: number;
}

let tokenCache: TokenCache | null = null;
let currencyCache: SimpleCache<Record<string, number>> | null = null;
let carrierCache: SimpleCache<ShipEntegraCarrier[]> | null = null;

function getApiBaseUrl(): string {
  return (process.env.SHIPENTEGRA_API_URL || DEFAULT_API_URL).replace(/\/+$/, "");
}

export function isShipEntegraConfigured(): boolean {
  return Boolean(
    process.env.SHIPENTEGRA_CLIENT_ID?.trim() &&
      process.env.SHIPENTEGRA_CLIENT_SECRET?.trim()
  );
}

function extractApiError(json: any, fallback: string): string {
  if (Array.isArray(json?.data) && json.data[0]) {
    const first = json.data[0];
    return first.description || first.message || fallback;
  }
  if (typeof json?.data?.description === "string") return json.data.description;
  if (typeof json?.data?.message === "string") return json.data.message;
  if (typeof json?.message === "string") return json.message;
  return fallback;
}

/**
 * Transliterates Turkish characters to ASCII and removes characters disallowed
 * by ShipEntegra's strict OpenAPI regexes.
 */
export function sanitizeShipEntegraText(
  raw: string,
  maxLen: number,
  options?: { allowComma?: boolean; fallback?: string }
): string {
  const trMap: Record<string, string> = {
    ç: "c",
    Ç: "C",
    ğ: "g",
    Ğ: "G",
    ı: "i",
    İ: "I",
    ö: "o",
    Ö: "O",
    ş: "s",
    Ş: "S",
    ü: "u",
    Ü: "U",
    ä: "a",
    Ä: "A",
    ß: "ss",
    é: "e",
    è: "e",
    ê: "e",
    à: "a",
    â: "a",
    ô: "o",
    û: "u",
    ñ: "n",
  };

  let str = (raw || "").replace(
    /[çÇğĞıİöÖşŞüÜäÄßéèêàâôûñ]/g,
    (ch) => trMap[ch] || ch
  );

  // Strip remaining diacritics
  str = str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  // Allow only characters accepted by OpenAPI regex ^[\w\s,'-]+$ or ^[\w\s'-]+$
  const pattern = options?.allowComma ? /[^a-zA-Z0-9\s,'_-]/g : /[^a-zA-Z0-9\s'_-]/g;
  str = str.replace(pattern, " ").replace(/\s+/g, " ").trim();

  if (!str && options?.fallback) {
    str = options.fallback;
  }
  return str.slice(0, maxLen).trim();
}

export function sanitizeShipEntegraZip(raw: string): string {
  const cleaned = (raw || "")
    .replace(/[^a-zA-Z0-9\-\s]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 15);
  return cleaned || "00000";
}

export function sanitizeShipEntegraPhone(raw: string): string {
  const cleaned = (raw || "")
    .replace(/[^0-9+\-\s()]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 32);
  return cleaned || "+905431543457";
}

/**
 * Ensures receiver/shipper name has at least two words (first + last name)
 * as required by ShipEntegra OpenAPI v4.0.4.
 */
export function sanitizeShipEntegraName(raw: string): string {
  const cleaned = sanitizeShipEntegraText(raw, 50, { fallback: "Musteri Alici" });
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length < 2) {
    return `${cleaned} Alici`.slice(0, 50).trim();
  }
  return cleaned;
}

export function splitShipEntegraAddress(fullAddress: string): {
  address1: string;
  address2?: string;
} {
  const cleaned = sanitizeShipEntegraText(fullAddress, 70, {
    allowComma: true,
    fallback: "Center Street 1",
  });
  if (cleaned.length <= 35) {
    return {
      address1: cleaned.length >= 5 ? cleaned : `${cleaned} Str 1`,
    };
  }
  // Split cleanly at nearest word boundary <= 35
  const slice = cleaned.slice(0, 35);
  const lastSpace = slice.lastIndexOf(" ");
  const cut = lastSpace >= 12 ? lastSpace : 35;
  const address1 = cleaned.slice(0, cut).trim();
  const address2 = cleaned.slice(cut).trim().slice(0, 35);
  return {
    address1: address1.length >= 5 ? address1 : `${address1} St 1`,
    ...(address2 ? { address2 } : {}),
  };
}

export async function getShipEntegraAccessToken(forceRefresh = false): Promise<string> {
  if (!forceRefresh && tokenCache && tokenCache.expiresAt > Date.now() + 60_000) {
    return tokenCache.token;
  }

  const clientId = process.env.SHIPENTEGRA_CLIENT_ID?.trim();
  const clientSecret = process.env.SHIPENTEGRA_CLIENT_SECRET?.trim();

  if (!clientId || !clientSecret) {
    throw new Error("ShipEntegra API kimlik bilgileri yapılandırılmamış.");
  }

  const res = await fetch(`${getApiBaseUrl()}/auth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ clientId, clientSecret }),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });

  const json = await res.json();
  if (!res.ok || json.status !== "success" || !json.data?.accessToken) {
    throw new Error(extractApiError(json, "ShipEntegra kimlik doğrulaması başarısız."));
  }

  // Cache for 50 minutes (tokens typically last 1 hour)
  tokenCache = {
    token: json.data.accessToken,
    expiresAt: Date.now() + 50 * 60 * 1000,
  };
  return tokenCache.token;
}

async function shipEntegraRequest<T = any>(
  pathOrFullUrl: string,
  init: RequestInit = {},
  retryOnAuthFail = true
): Promise<T> {
  const token = await getShipEntegraAccessToken();
  const url = pathOrFullUrl.startsWith("http")
    ? pathOrFullUrl
    : `${getApiBaseUrl()}${pathOrFullUrl}`;

  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      "Accept-Language": "tr",
      Authorization: `Bearer ${token}`,
      ...(init.headers || {}),
    },
    cache: "no-store",
    signal: init.signal || AbortSignal.timeout(15_000),
  });

  if (res.status === 401 && retryOnAuthFail) {
    await getShipEntegraAccessToken(true);
    return shipEntegraRequest<T>(pathOrFullUrl, init, false);
  }

  if (res.status === 429 && retryOnAuthFail) {
    await new Promise((resolve) => setTimeout(resolve, 600));
    return shipEntegraRequest<T>(pathOrFullUrl, init, false);
  }

  const json = await res.json().catch(() => null);
  if (!res.ok || !json || json.status !== "success") {
    throw new Error(
      extractApiError(json, `ShipEntegra API hatası (HTTP ${res.status})`)
    );
  }

  return json as T;
}

/**
 * Fetches live TRY exchange rates from ShipEntegra (`GET /settings/currencies`).
 * Returns map like { TRY: 1, USD: 52.04, EUR: 55.54, GBP: 66.22 }.
 */
export async function getShipEntegraExchangeRates(): Promise<Record<string, number>> {
  if (currencyCache && currencyCache.expiresAt > Date.now()) {
    return currencyCache.data;
  }

  const json = await shipEntegraRequest<{
    status: string;
    data: Array<{ code: string; amount: number }>;
  }>("/settings/currencies", { method: "GET" });

  const rates: Record<string, number> = { TRY: 1 };
  for (const row of json.data || []) {
    if (row?.code && typeof row.amount === "number" && row.amount > 0) {
      rates[row.code.toUpperCase()] = row.amount;
    }
  }

  currencyCache = {
    data: rates,
    expiresAt: Date.now() + 15 * 60 * 1000,
  };
  return rates;
}

/**
 * Lists carriers enabled for this ShipEntegra account (`GET /users/carriers`).
 */
export async function getShipEntegraCarriers(): Promise<ShipEntegraCarrier[]> {
  if (carrierCache && carrierCache.expiresAt > Date.now()) {
    return carrierCache.data;
  }

  const json = await shipEntegraRequest<{
    status: string;
    data: ShipEntegraCarrier[];
  }>("/users/carriers", { method: "GET" });

  const carriers = Array.isArray(json.data) ? json.data : [];
  carrierCache = {
    data: carriers,
    expiresAt: Date.now() + 15 * 60 * 1000,
  };
  return carriers;
}

function isCarrierRelevantForCountry(carrierValue: string, country: string): boolean {
  const v = carrierValue.toLowerCase();
  const c = country.toUpperCase();

  if (v.includes("amerika") || v.includes("usa") || v.includes("-us")) {
    return c === "US";
  }
  if (v.includes("ingiltere")) {
    return c === "GB";
  }
  if (v.includes("almanya")) {
    return c === "DE";
  }
  if (v.includes("fransa")) {
    return c === "FR";
  }
  if (v.includes("avustralya")) {
    return c === "AU";
  }
  if (v.includes("karayolu")) {
    return !["US", "CA", "AU"].includes(c);
  }
  return true;
}

function classifyServiceMeta(carrierValue: string): {
  serviceType: "EXPRESS" | "ECO" | "ROAD";
  estimatedDays: string;
} {
  const v = carrierValue.toLowerCase();
  if (v.includes("karayolu")) {
    return { serviceType: "ROAD", estimatedDays: "6-10 İş Günü" };
  }
  if (v.includes("ups") || v.includes("dhl") || v.includes("fedex") || v.includes("express") || v.includes("ekspress") || v.includes("expedited") || v.includes("premium")) {
    return { serviceType: "EXPRESS", estimatedDays: "2-4 İş Günü" };
  }
  if (v.includes("ingiltere-eko-plus")) {
    return { serviceType: "ECO", estimatedDays: "4-7 İş Günü" };
  }
  if (v.includes("widect")) {
    return { serviceType: "ECO", estimatedDays: "4-7 İş Günü" };
  }
  return { serviceType: "ECO", estimatedDays: "4-8 İş Günü" };
}

/**
 * Estimates total package weight and volumetric weight (desi) for a cart or
 * order of lighting products using product shipping metadata (if set) or
 * sensible chandelier box defaults derived from product dimensions.
 *
 * Computes per-box billable weight `max(unitWeight, unitVolumetric)` per unit
 * because lighting fixtures ship in individual protective boxes.
 */
export function estimateOrderPackage(
  items: Array<{
    quantity: number;
    features?: Record<string, any> | null;
  }>
): ShipEntegraPackageEstimate {
  let totalWeight = 0;
  let totalVolumetric = 0;
  let totalBillable = 0;
  let totalPackages = 0;
  let maxW = 30;
  let maxL = 30;
  let stackedH = 0;

  for (const item of items) {
    const qty = Math.max(1, Number(item.quantity) || 1);
    const shipping = item.features?.shipping || {};
    const dims = item.features?.dimensions || {};

    // Box dimensions (cm): prefer explicit shipping box fields; fallback to conservative box from product dimensions
    const rawW = Number(shipping.boxWidth) || Math.min(80, Math.max(25, Math.round((Number(dims.width) || 35) * 0.85)));
    const rawL = Number(shipping.boxLength) || Math.min(80, Math.max(25, Math.round((Number(dims.depth) || Number(dims.width) || 35) * 0.85)));
    // Chandeliers ship flat-packed with coiled cables, so box height is typically compact (~18-25 cm) unless specified
    const rawH = Number(shipping.boxHeight) || 20;
    const unitWeight = Number(shipping.weightKg) || 3.5;

    const unitVol = (rawW * rawL * rawH) / 5000;
    const unitBillable = Math.max(unitWeight, unitVol);

    totalWeight += unitWeight * qty;
    totalVolumetric += unitVol * qty;
    totalBillable += unitBillable * qty;
    totalPackages += qty;
    maxW = Math.max(maxW, Math.min(300, Math.round(rawW)));
    maxL = Math.max(maxL, Math.min(300, Math.round(rawL)));
    stackedH += rawH * qty;
  }

  const finalWidth = Math.min(300, Math.max(10, Math.round(maxW)));
  const finalLength = Math.min(300, Math.max(10, Math.round(maxL)));
  const finalHeight = Math.min(300, Math.max(10, Math.round(stackedH || 20)));
  const roundedWeight = Math.max(0.5, Math.round(totalWeight * 100) / 100);
  const roundedVolumetric = Math.max(0.5, Math.round(totalVolumetric * 100) / 100);
  const roundedBillable = Math.max(0.5, Math.round(totalBillable * 100) / 100);
  const kgDesi = Math.max(roundedWeight, roundedVolumetric, roundedBillable);

  return {
    width: finalWidth,
    height: finalHeight,
    length: finalLength,
    weight: roundedWeight,
    volumetricWeight: roundedVolumetric,
    kgDesi: Math.round(kgDesi * 100) / 100,
    packageQuantity: Math.max(1, totalPackages),
  };
}

/**
 * Calculates live shipping quotes for all allowed carriers serving the target
 * country via `POST /tools/calculate` in parallel, converted to TRY, EUR, GBP,
 * and destination local currency using ShipEntegra's live exchange rates.
 */
export async function calculateShipEntegraRates(
  country: string,
  kgDesi: number
): Promise<{
  quotes: ShipEntegraRateQuote[];
  usdToTry: number;
  eurToTry: number;
  gbpToTry: number;
  chfToTry: number;
  currencyRates: Record<string, number>;
}> {
  const rawCountry = country.trim().toUpperCase();
  const destCountry = rawCountry === "UK" ? "GB" : rawCountry;
  const countryInfo = getCountryByCode(destCountry);
  const billableWeight = Math.max(0.1, Math.round(kgDesi * 100) / 100);

  const [carriers, rates] = await Promise.all([
    getShipEntegraCarriers(),
    getShipEntegraExchangeRates(),
  ]);

  const mergedRates: Record<string, number> = {
    ...FALLBACK_TRY_RATES,
    ...rates,
  };
  const usdToTry = mergedRates.USD;
  const eurToTry = mergedRates.EUR;
  const gbpToTry = mergedRates.GBP;
  const chfToTry = mergedRates.CHF;

  const eligibleCarriers = carriers.filter((c) =>
    isCarrierRelevantForCountry(c.value, destCountry)
  );

  const quoteResults = await Promise.allSettled(
    eligibleCarriers.map(async (carrier): Promise<ShipEntegraRateQuote | null> => {
      const json = await shipEntegraRequest<{
        status: string;
        data?: {
          success?: boolean;
          price?: number;
          fuel?: number;
          totalPrice?: number;
          additionalFee?: number;
          additonalFee?: number; // Live API typo observed in production
          additionalFeeDescription?: string;
          additonalFeeDescription?: string;
          currency?: string;
        };
      }>("/tools/calculate", {
        method: "POST",
        body: JSON.stringify({
          country: destCountry,
          kgDesi: billableWeight,
          seCarrier: carrier.value,
          isAmazonShipment: 0,
        }),
      });

      const d = json.data;
      if (!d || !d.success) return null;

      const priceUsd = Number(d.price || 0);
      const fuelUsd = Number(d.fuel || 0);
      const additionalFeeUsd = Number(d.additionalFee ?? d.additonalFee ?? 0);
      const totalUsd = Number(
        d.totalPrice ?? priceUsd + fuelUsd + additionalFeeUsd
      );

      if (!Number.isFinite(totalUsd) || totalUsd <= 0) return null;

      const totalTry = Math.round(totalUsd * usdToTry);
      const totalEur = Math.round(((totalUsd * usdToTry) / eurToTry) * 100) / 100;
      const totalGbp = Math.round(((totalUsd * usdToTry) / gbpToTry) * 100) / 100;
      const localRate =
        mergedRates[countryInfo.currency] ||
        mergedRates[countryInfo.defaultInvoiceCurrency] ||
        eurToTry;
      const localCurrency = mergedRates[countryInfo.currency]
        ? countryInfo.currency
        : countryInfo.defaultInvoiceCurrency;
      const localSymbol = mergedRates[countryInfo.currency]
        ? countryInfo.currencySymbol
        : countryInfo.defaultInvoiceCurrency === "GBP"
          ? "£"
          : countryInfo.defaultInvoiceCurrency === "USD"
            ? "$"
            : "€";
      const localAmount = Math.round(((totalUsd * usdToTry) / localRate) * 100) / 100;
      const meta = classifyServiceMeta(carrier.value);

      return {
        carrier: carrier.value,
        title: carrier.title,
        serviceType: meta.serviceType,
        priceUsd: Math.round(priceUsd * 100) / 100,
        fuelUsd: Math.round(fuelUsd * 100) / 100,
        additionalFeeUsd: Math.round(additionalFeeUsd * 100) / 100,
        additionalFeeDescription:
          d.additionalFeeDescription || d.additonalFeeDescription || undefined,
        totalUsd: Math.round(totalUsd * 100) / 100,
        totalTry,
        totalEur,
        totalGbp,
        localAmount,
        localCurrency,
        localSymbol,
        estimatedDays: meta.estimatedDays,
        labelUrl: carrier.info?.url,
        specialService: carrier.info?.specialService,
      };
    })
  );

  const quotes = quoteResults
    .filter(
      (r): r is PromiseFulfilledResult<ShipEntegraRateQuote | null> =>
        r.status === "fulfilled"
    )
    .map((r) => r.value)
    .filter((q): q is ShipEntegraRateQuote => q !== null)
    .sort((a, b) => a.totalUsd - b.totalUsd);

  return {
    quotes,
    usdToTry,
    eurToTry,
    gbpToTry,
    chfToTry,
    currencyRates: mergedRates,
  };
}

/**
 * Fast, rate-limit-safe feed quote helper tailored for Google Merchant XML
 * generation. Queries only the optimal cheapest carrier(s) for the target
 * country (1 API call in the common case instead of 8-11) and caches results
 * for 6 hours.
 */
const feedQuoteCache = new Map<
  string,
  { quote: ShipEntegraRateQuote | null; expiresAt: number }
>();

const WIDECT_PREFERRED_COUNTRIES = new Set([
  "DE",
  "NL",
  "FR",
  "BE",
  "DK",
  "SE",
  "ES",
  "LU",
  "PT",
  "CA",
  "AU",
]);

function getFeedCarrierPriority(country: string): Array<{ value: string; title: string }> {
  const c = country.toUpperCase();
  if (c === "GB") {
    return [
      { value: "shipentegra-karayolu", title: "ShipEntegra Karayolu" },
      { value: "shipentegra-ingiltere-eko-plus", title: "ShipEntegra İngiltere Eko Plus" },
      { value: "shipentegra-eco", title: "ShipEntegra Eko" },
    ];
  }
  if (c === "US") {
    return [
      { value: "shipentegra-amerika-eko-plus", title: "ShipEntegra Amerika Eko Plus" },
      { value: "shipentegra-widect", title: "ShipEntegra Widect" },
      { value: "shipentegra-eco", title: "ShipEntegra Eko" },
    ];
  }
  if (c === "CA" || c === "AU") {
    return [
      { value: "shipentegra-widect", title: "ShipEntegra Widect" },
      { value: "shipentegra-eco", title: "ShipEntegra Eko" },
      { value: "shipentegra-express", title: "ShipEntegra Express" },
    ];
  }
  if (WIDECT_PREFERRED_COUNTRIES.has(c)) {
    return [
      { value: "shipentegra-widect", title: "ShipEntegra Widect" },
      { value: "shipentegra-karayolu", title: "ShipEntegra Karayolu" },
      { value: "shipentegra-eco", title: "ShipEntegra Eko" },
    ];
  }
  return [
    { value: "shipentegra-karayolu", title: "ShipEntegra Karayolu" },
    { value: "shipentegra-eco", title: "ShipEntegra Eko" },
    { value: "shipentegra-express", title: "ShipEntegra Express" },
  ];
}

export async function getCheapestShipEntegraQuote(
  country: string,
  kgDesi: number,
  preloadedRates?: Record<string, number>
): Promise<ShipEntegraRateQuote | null> {
  const raw = country.trim().toUpperCase();
  const dest = raw === "UK" ? "GB" : raw;
  const bucketKg = Math.max(1, Math.ceil(kgDesi));
  const cacheKey = `${dest}:${bucketKg}`;

  const cached = feedQuoteCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.quote;
  }

  const rates = preloadedRates || {
    ...FALLBACK_TRY_RATES,
    ...(await getShipEntegraExchangeRates().catch(() => ({}))),
  };
  const usdToTry = rates.USD || FALLBACK_TRY_RATES.USD;
  const eurToTry = rates.EUR || FALLBACK_TRY_RATES.EUR;
  const gbpToTry = rates.GBP || FALLBACK_TRY_RATES.GBP;
  const countryInfo = getCountryByCode(dest);

  const candidates = getFeedCarrierPriority(dest);

  for (const candidate of candidates) {
    try {
      const json = await shipEntegraRequest<{
        status: string;
        data?: {
          success?: boolean;
          price?: number;
          fuel?: number;
          totalPrice?: number;
          additionalFee?: number;
          additonalFee?: number;
          additionalFeeDescription?: string;
          additonalFeeDescription?: string;
        };
      }>("/tools/calculate", {
        method: "POST",
        body: JSON.stringify({
          country: dest,
          kgDesi: bucketKg,
          seCarrier: candidate.value,
          isAmazonShipment: 0,
        }),
      });

      const d = json.data;
      if (!d || !d.success) continue;

      const priceUsd = Number(d.price || 0);
      const fuelUsd = Number(d.fuel || 0);
      const additionalFeeUsd = Number(d.additionalFee ?? d.additonalFee ?? 0);
      const totalUsd = Number(
        d.totalPrice ?? priceUsd + fuelUsd + additionalFeeUsd
      );
      if (!Number.isFinite(totalUsd) || totalUsd <= 0) continue;

      const totalTry = Math.round(totalUsd * usdToTry);
      const totalEur = Math.round(((totalUsd * usdToTry) / eurToTry) * 100) / 100;
      const totalGbp = Math.round(((totalUsd * usdToTry) / gbpToTry) * 100) / 100;
      const localRate =
        rates[countryInfo.currency] ||
        rates[countryInfo.defaultInvoiceCurrency] ||
        eurToTry;
      const localCurrency = rates[countryInfo.currency]
        ? countryInfo.currency
        : countryInfo.defaultInvoiceCurrency;
      const localSymbol = rates[countryInfo.currency]
        ? countryInfo.currencySymbol
        : countryInfo.defaultInvoiceCurrency === "GBP"
          ? "£"
          : countryInfo.defaultInvoiceCurrency === "USD"
            ? "$"
            : "€";
      const localAmount = Math.round(((totalUsd * usdToTry) / localRate) * 100) / 100;
      const meta = classifyServiceMeta(candidate.value);

      const quote: ShipEntegraRateQuote = {
        carrier: candidate.value,
        title: candidate.title,
        serviceType: meta.serviceType,
        priceUsd: Math.round(priceUsd * 100) / 100,
        fuelUsd: Math.round(fuelUsd * 100) / 100,
        additionalFeeUsd: Math.round(additionalFeeUsd * 100) / 100,
        additionalFeeDescription:
          d.additionalFeeDescription || d.additonalFeeDescription || undefined,
        totalUsd: Math.round(totalUsd * 100) / 100,
        totalTry,
        totalEur,
        totalGbp,
        localAmount,
        localCurrency,
        localSymbol,
        estimatedDays: meta.estimatedDays,
      };

      feedQuoteCache.set(cacheKey, {
        quote,
        expiresAt: Date.now() + 6 * 60 * 60 * 1000,
      });
      return quote;
    } catch {
      // Try next fallback carrier
    }
  }

  return null;
}

/**
 * Creates a shipment order on ShipEntegra via modern `POST /orders`.
 */
export async function createShipEntegraOrder(input: {
  orderNumber: string;
  currency: "USD" | "EUR" | "GBP" | "TRY";
  description: string;
  shippingType: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  vatNumber?: string;
  reference?: string;
  shipTo: {
    name: string;
    address1: string;
    address2?: string;
    city: string;
    state?: string;
    zipCode: string;
    country: string;
    phone?: string;
    email?: string;
  };
  products: Array<{
    name: string;
    quantity: number;
    unitPrice: number;
    hsCode: string;
    sku?: string;
    imageUrl?: string;
    lineItemKey?: string;
  }>;
  packages: Array<{
    width: number;
    height: number;
    length: number;
    weight: number;
    packageQuantity: number;
  }>;
}): Promise<ShipEntegraCreatedOrder> {
  const { address1, address2 } = input.shipTo.address2
    ? {
        address1: sanitizeShipEntegraText(input.shipTo.address1, 35, {
          allowComma: true,
          fallback: "Main Street 1",
        }),
        address2: sanitizeShipEntegraText(input.shipTo.address2, 35, {
          allowComma: true,
        }),
      }
    : splitShipEntegraAddress(input.shipTo.address1);

  const country = input.shipTo.country.trim().toUpperCase().slice(0, 2);
  const city = sanitizeShipEntegraText(input.shipTo.city, 35, {
    fallback: "Center",
  });
  const state = input.shipTo.state
    ? sanitizeShipEntegraText(input.shipTo.state, 35)
    : undefined;

  const payload: Record<string, any> = {
    currency: input.currency,
    description: sanitizeShipEntegraText(input.description, 50, {
      fallback: "Chandelier Lighting Fixture",
    }),
    orderNumber: input.orderNumber.slice(0, 48),
    exportReason: "Sale",
    shippingType: input.shippingType,
    ...(input.vatNumber?.trim() ? { vatNumber: input.vatNumber.trim() } : {}),
    ...(input.reference?.trim()
      ? { reference: sanitizeShipEntegraText(input.reference, 48) }
      : {}),
    shipFrom: YUCEL_AVIZE_SHIP_FROM,
    shipTo: {
      name: sanitizeShipEntegraName(input.shipTo.name),
      address1: address1.length >= 5 ? address1 : `${address1} St 1`,
      ...(address2 ? { address2 } : {}),
      city: city.length >= 2 ? city : `${city} City`,
      ...(state ? { state } : {}),
      zipCode: sanitizeShipEntegraZip(input.shipTo.zipCode),
      country,
      ...(input.shipTo.phone
        ? { phone: sanitizeShipEntegraPhone(input.shipTo.phone) }
        : {}),
      ...(input.shipTo.email ? { email: input.shipTo.email.trim().slice(0, 60) } : {}),
    },
    products: input.products.map((p, idx) => {
      const sku = (p.sku || `YCL-${idx + 1}`).slice(0, 64);
      const hsDigits = (p.hsCode || "940511").replace(/[^0-9.]/g, "");
      return {
        name: sanitizeShipEntegraText(p.name, 200, {
          fallback: "Lighting Fixture",
        }),
        quantity: Math.max(1, Math.round(p.quantity)),
        unitPrice: Math.max(0.01, Math.round(p.unitPrice * 100) / 100),
        lineItemKey: (p.lineItemKey || `LI-${idx + 1}`).slice(0, 64),
        hsCode: hsDigits.length >= 6 ? hsDigits.slice(0, 20) : "940511",
        sku,
        merchantPid: sku.slice(0, 70),
        manufacturerPid: sku.slice(0, 70),
        ...(p.imageUrl && p.imageUrl.length <= 255
          ? { imageUrl: p.imageUrl }
          : {}),
      };
    }),
    packages: input.packages.map((pkg) => ({
      width: Math.min(300, Math.max(1, Math.round(pkg.width))),
      height: Math.min(300, Math.max(1, Math.round(pkg.height))),
      length: Math.min(300, Math.max(1, Math.round(pkg.length))),
      weight: Math.min(1000, Math.max(0.1, Math.round(pkg.weight * 100) / 100)),
      packageQuantity: Math.min(200, Math.max(1, Math.round(pkg.packageQuantity))),
    })),
  };

  const json = await shipEntegraRequest<{
    status: string;
    data: ShipEntegraCreatedOrder;
  }>("/orders", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  return json.data;
}

/**
 * Generates a shipping label + commercial invoice PDF for an existing
 * ShipEntegra order ID (`POST /logistics/labels/shipentegra` or carrier URL).
 */
export async function createShipEntegraLabel(input: {
  shipEntegraOrderId: number;
  carrierValue: string;
  country: string;
  verpackg?: -1 | 1 | 2;
  insurance?: boolean;
  content?: string;
  weight?: number;
  currency?: string;
  iossNumber?: string;
}): Promise<ShipEntegraLabelResult> {
  const carriers = await getShipEntegraCarriers();
  const carrier = carriers.find((c) => c.value === input.carrierValue);
  const endpointUrl =
    carrier?.info?.url || `${getApiBaseUrl()}/logistics/labels/shipentegra`;
  const specialService =
    carrier?.info?.specialService !== undefined &&
    carrier?.info?.specialService !== ""
      ? carrier.info.specialService
      : input.carrierValue;

  const isGenericShipEntegraEndpoint = endpointUrl.endsWith(
    "/logistics/labels/shipentegra"
  );

  const body: Record<string, any> = {
    orderId: input.shipEntegraOrderId,
    ...(specialService !== undefined && specialService !== ""
      ? { specialService: String(specialService) }
      : {}),
    ...(isGenericShipEntegraEndpoint
      ? {
          verpackg:
            input.country.toUpperCase() === "DE" ? (input.verpackg ?? 1) : -1,
          insurance: Boolean(input.insurance),
        }
      : {}),
    ...(input.content
      ? { content: sanitizeShipEntegraText(input.content, 50) }
      : {}),
    ...(input.weight ? { weight: input.weight } : {}),
    ...(input.currency ? { currency: input.currency } : {}),
    ...(input.iossNumber ? { iossNumber: input.iossNumber.slice(0, 19) } : {}),
  };

  const json = await shipEntegraRequest<{
    status: string;
    data: ShipEntegraLabelResult;
  }>(endpointUrl, {
    method: "POST",
    body: JSON.stringify(body),
  });

  if (!json.data?.success) {
    throw new Error(json.data?.message || "ShipEntegra etiketi oluşturulamadı.");
  }

  return json.data;
}

/**
 * Queries live cargo tracking activities (`GET /logistics/shipments/activities`).
 */
export async function getShipEntegraCargoActivities(
  trackingNumber: string
): Promise<ShipEntegraTrackingResult | null> {
  const clean = trackingNumber.trim();
  if (!clean) return null;

  try {
    const json = await shipEntegraRequest<{
      status: string;
      data?: ShipEntegraTrackingResult;
    }>(`/logistics/shipments/activities?trackingNumber=${encodeURIComponent(clean)}`, {
      method: "GET",
    });

    if (!json.data) return null;
    return {
      ...json.data,
      activities: Array.isArray(json.data.activities) ? json.data.activities : [],
    };
  } catch (err) {
    console.error("ShipEntegra tracking lookup failed:", err);
    return null;
  }
}

/**
 * Marks a ShipEntegra order as ETGB (Mikro İhracat) via `PATCH /orders/etgb`.
 */
export async function markShipEntegraOrderEtgb(input: {
  shipEntegraOrderId: number;
  mark: boolean;
  invoiceNumber?: string;
  invoiceDate?: string;
  title?: string;
  taxId?: string;
  origin?: string;
}): Promise<{ success: boolean; message: string; description: string }> {
  const json = await shipEntegraRequest<{
    status: string;
    data: Array<{
      success: boolean;
      orderId: number;
      message: string;
      description: string;
    }>;
  }>("/orders/etgb", {
    method: "PATCH",
    body: JSON.stringify({
      mark: input.mark,
      orders: [
        {
          orderId: input.shipEntegraOrderId,
          ...(input.invoiceNumber ? { invoiceNumber: input.invoiceNumber.trim() } : {}),
          ...(input.invoiceDate ? { invoiceDate: input.invoiceDate.trim() } : {}),
          ...(input.title ? { title: input.title.trim() } : {}),
          ...(input.taxId ? { taxId: input.taxId.trim() } : {}),
          origin: input.origin || "TR",
        },
      ],
    }),
  });

  const first = json.data?.[0];
  if (!first) {
    throw new Error("ETGB yanıtı alınamadı.");
  }
  return {
    success: Boolean(first.success),
    message: first.message,
    description: first.description,
  };
}
