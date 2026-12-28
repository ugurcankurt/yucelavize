export interface ShippingCountry {
  code: string; // ISO 3166-1 alpha-2
  name: string;
  flag: string;
  isEu: boolean;
  /** Standard destination import VAT/GST rate (%) in 2026. 0 for TR (included in price) and US (no federal VAT). */
  vatRate: number;
  /** Local display currency code */
  currency: string;
  /** Local currency symbol */
  currencySymbol: string;
  /** Preferred ShipEntegra commercial invoice currency */
  defaultInvoiceCurrency: "EUR" | "USD" | "GBP" | "TRY";
  requiresState?: boolean;
  phonePlaceholder: string;
  postalPlaceholder: string;
}

export const SHIPPING_COUNTRIES: ShippingCountry[] = [
  {
    code: "TR",
    name: "Türkiye (Ücretsiz Kargo)",
    flag: "🇹🇷",
    isEu: false,
    vatRate: 0,
    currency: "TRY",
    currencySymbol: "₺",
    defaultInvoiceCurrency: "TRY",
    phonePlaceholder: "05XX XXX XX XX",
    postalPlaceholder: "34295",
  },
  // İngiltere & yoğun talep gören başlıca Avrupa ülkeleri
  {
    code: "GB",
    name: "İngiltere / Birleşik Krallık (United Kingdom)",
    flag: "🇬🇧",
    isEu: false,
    vatRate: 20,
    currency: "GBP",
    currencySymbol: "£",
    defaultInvoiceCurrency: "GBP",
    phonePlaceholder: "+44 7700 900123",
    postalPlaceholder: "SW1A 1AA",
  },
  {
    code: "DE",
    name: "Almanya (Deutschland)",
    flag: "🇩🇪",
    isEu: true,
    vatRate: 19,
    currency: "EUR",
    currencySymbol: "€",
    defaultInvoiceCurrency: "EUR",
    phonePlaceholder: "+49 170 1234567",
    postalPlaceholder: "10115",
  },
  {
    code: "NL",
    name: "Hollanda (Nederland)",
    flag: "🇳🇱",
    isEu: true,
    vatRate: 21,
    currency: "EUR",
    currencySymbol: "€",
    defaultInvoiceCurrency: "EUR",
    phonePlaceholder: "+31 6 12345678",
    postalPlaceholder: "1012 JS",
  },
  {
    code: "FR",
    name: "Fransa (France)",
    flag: "🇫🇷",
    isEu: true,
    vatRate: 20,
    currency: "EUR",
    currencySymbol: "€",
    defaultInvoiceCurrency: "EUR",
    phonePlaceholder: "+33 6 12 34 56 78",
    postalPlaceholder: "75001",
  },
  {
    code: "BE",
    name: "Belçika (België / Belgique)",
    flag: "🇧🇪",
    isEu: true,
    vatRate: 21,
    currency: "EUR",
    currencySymbol: "€",
    defaultInvoiceCurrency: "EUR",
    phonePlaceholder: "+32 470 12 34 56",
    postalPlaceholder: "1000",
  },
  {
    code: "AT",
    name: "Avusturya (Österreich)",
    flag: "🇦🇹",
    isEu: true,
    vatRate: 20,
    currency: "EUR",
    currencySymbol: "€",
    defaultInvoiceCurrency: "EUR",
    phonePlaceholder: "+43 660 1234567",
    postalPlaceholder: "1010",
  },
  {
    code: "CH",
    name: "İsviçre (Schweiz / Suisse)",
    flag: "🇨🇭",
    isEu: false,
    vatRate: 8.1,
    currency: "CHF",
    currencySymbol: "CHF ",
    defaultInvoiceCurrency: "EUR",
    phonePlaceholder: "+41 79 123 45 67",
    postalPlaceholder: "8001",
  },
  {
    code: "DK",
    name: "Danimarka (Danmark)",
    flag: "🇩🇰",
    isEu: true,
    vatRate: 25,
    currency: "EUR",
    currencySymbol: "€",
    defaultInvoiceCurrency: "EUR",
    phonePlaceholder: "+45 20 12 34 56",
    postalPlaceholder: "1050",
  },
  {
    code: "SE",
    name: "İsveç (Sverige)",
    flag: "🇸🇪",
    isEu: true,
    vatRate: 25,
    currency: "SEK",
    currencySymbol: "kr ",
    defaultInvoiceCurrency: "EUR",
    phonePlaceholder: "+46 70 123 45 67",
    postalPlaceholder: "111 22",
  },
  {
    code: "NO",
    name: "Norveç (Norge)",
    flag: "🇳🇴",
    isEu: false,
    vatRate: 25,
    currency: "NOK",
    currencySymbol: "kr ",
    defaultInvoiceCurrency: "EUR",
    phonePlaceholder: "+47 412 34 567",
    postalPlaceholder: "0150",
  },
  {
    code: "IT",
    name: "İtalya (Italia)",
    flag: "🇮🇹",
    isEu: true,
    vatRate: 22,
    currency: "EUR",
    currencySymbol: "€",
    defaultInvoiceCurrency: "EUR",
    phonePlaceholder: "+39 320 1234567",
    postalPlaceholder: "00118",
  },
  {
    code: "ES",
    name: "İspanya (España)",
    flag: "🇪🇸",
    isEu: true,
    vatRate: 21,
    currency: "EUR",
    currencySymbol: "€",
    defaultInvoiceCurrency: "EUR",
    phonePlaceholder: "+34 612 34 56 78",
    postalPlaceholder: "28001",
  },
  {
    code: "LU",
    name: "Lüksemburg (Luxembourg)",
    flag: "🇱🇺",
    isEu: true,
    vatRate: 17,
    currency: "EUR",
    currencySymbol: "€",
    defaultInvoiceCurrency: "EUR",
    phonePlaceholder: "+352 621 123 456",
    postalPlaceholder: "L-1111",
  },
  {
    code: "IE",
    name: "İrlanda (Ireland)",
    flag: "🇮🇪",
    isEu: true,
    vatRate: 23,
    currency: "EUR",
    currencySymbol: "€",
    defaultInvoiceCurrency: "EUR",
    phonePlaceholder: "+353 85 123 4567",
    postalPlaceholder: "D02 X285",
  },
  {
    code: "PL",
    name: "Polonya (Polska)",
    flag: "🇵🇱",
    isEu: true,
    vatRate: 23,
    currency: "EUR",
    currencySymbol: "€",
    defaultInvoiceCurrency: "EUR",
    phonePlaceholder: "+48 501 234 567",
    postalPlaceholder: "00-001",
  },
  {
    code: "CZ",
    name: "Çekya (Česko)",
    flag: "🇨🇿",
    isEu: true,
    vatRate: 21,
    currency: "EUR",
    currencySymbol: "€",
    defaultInvoiceCurrency: "EUR",
    phonePlaceholder: "+420 601 123 456",
    postalPlaceholder: "110 00",
  },
  {
    code: "GR",
    name: "Yunanistan (Greece)",
    flag: "🇬🇷",
    isEu: true,
    vatRate: 24,
    currency: "EUR",
    currencySymbol: "€",
    defaultInvoiceCurrency: "EUR",
    phonePlaceholder: "+30 691 234 5678",
    postalPlaceholder: "105 52",
  },
  {
    code: "BG",
    name: "Bulgaristan (Bulgaria)",
    flag: "🇧🇬",
    isEu: true,
    vatRate: 20,
    currency: "EUR",
    currencySymbol: "€",
    defaultInvoiceCurrency: "EUR",
    phonePlaceholder: "+359 88 123 4567",
    postalPlaceholder: "1000",
  },
  {
    code: "RO",
    name: "Romanya (România)",
    flag: "🇷🇴",
    isEu: true,
    vatRate: 21, // Raised from 19% to 21% effective Aug 1, 2025
    currency: "RON",
    currencySymbol: "RON ",
    defaultInvoiceCurrency: "EUR",
    phonePlaceholder: "+40 721 234 567",
    postalPlaceholder: "010011",
  },
  {
    code: "HU",
    name: "Macaristan (Magyarország)",
    flag: "🇭🇺",
    isEu: true,
    vatRate: 27,
    currency: "EUR",
    currencySymbol: "€",
    defaultInvoiceCurrency: "EUR",
    phonePlaceholder: "+36 20 123 4567",
    postalPlaceholder: "1051",
  },
  {
    code: "FI",
    name: "Finlandiya (Suomi)",
    flag: "🇫🇮",
    isEu: true,
    vatRate: 25.5,
    currency: "EUR",
    currencySymbol: "€",
    defaultInvoiceCurrency: "EUR",
    phonePlaceholder: "+358 40 123 4567",
    postalPlaceholder: "00100",
  },
  {
    code: "PT",
    name: "Portekiz (Portugal)",
    flag: "🇵🇹",
    isEu: true,
    vatRate: 23,
    currency: "EUR",
    currencySymbol: "€",
    defaultInvoiceCurrency: "EUR",
    phonePlaceholder: "+351 912 345 678",
    postalPlaceholder: "1100-148",
  },
  {
    code: "SK",
    name: "Slovakya (Slovensko)",
    flag: "🇸🇰",
    isEu: true,
    vatRate: 23,
    currency: "EUR",
    currencySymbol: "€",
    defaultInvoiceCurrency: "EUR",
    phonePlaceholder: "+421 901 234 567",
    postalPlaceholder: "811 01",
  },
  {
    code: "HR",
    name: "Hırvatistan (Hrvatska)",
    flag: "🇭🇷",
    isEu: true,
    vatRate: 25,
    currency: "EUR",
    currencySymbol: "€",
    defaultInvoiceCurrency: "EUR",
    phonePlaceholder: "+385 91 234 5678",
    postalPlaceholder: "10000",
  },
  {
    code: "SI",
    name: "Slovenya (Slovenija)",
    flag: "🇸🇮",
    isEu: true,
    vatRate: 22,
    currency: "EUR",
    currencySymbol: "€",
    defaultInvoiceCurrency: "EUR",
    phonePlaceholder: "+386 40 123 456",
    postalPlaceholder: "1000",
  },
  {
    code: "EE",
    name: "Estonya (Eesti)",
    flag: "🇪🇪",
    isEu: true,
    vatRate: 24,
    currency: "EUR",
    currencySymbol: "€",
    defaultInvoiceCurrency: "EUR",
    phonePlaceholder: "+372 5123 4567",
    postalPlaceholder: "10111",
  },
  {
    code: "US",
    name: "ABD (United States)",
    flag: "🇺🇸",
    isEu: false,
    vatRate: 0, // No federal VAT; US tariffs apply (Section 321 $800 de minimis suspended Aug 29, 2025)
    currency: "USD",
    currencySymbol: "$",
    defaultInvoiceCurrency: "USD",
    requiresState: true,
    phonePlaceholder: "+1 212 555 0199",
    postalPlaceholder: "10001",
  },
  {
    code: "CA",
    name: "Kanada (Canada)",
    flag: "🇨🇦",
    isEu: false,
    vatRate: 13, // Average GST/HST (5% federal GST + provincial)
    currency: "CAD",
    currencySymbol: "CA$",
    defaultInvoiceCurrency: "USD",
    requiresState: true,
    phonePlaceholder: "+1 416 555 0199",
    postalPlaceholder: "M5V 2T6",
  },
  {
    code: "AU",
    name: "Avustralya (Australia)",
    flag: "🇦🇺",
    isEu: false,
    vatRate: 10, // GST 10%
    currency: "AUD",
    currencySymbol: "A$",
    defaultInvoiceCurrency: "USD",
    phonePlaceholder: "+61 412 345 678",
    postalPlaceholder: "2000",
  },
];

export type CustomsRegime =
  | "TR_DOMESTIC"
  | "EU_LOW_VALUE_2026"
  | "EU_STANDARD_2026"
  | "UK_UNDER_135_GBP"
  | "UK_OVER_135_GBP"
  | "CH_DE_MINIMIS"
  | "CH_STANDARD"
  | "NO_VOEC"
  | "US_TARIFF_2026"
  | "CA_IMPORT"
  | "AU_LOW_VALUE"
  | "AU_STANDARD";

export interface CustomsCalculationResult {
  vatRate: number;
  dutyRate: number;
  importVat: number;
  customsDuty: number;
  handlingFee: number;
  /** Total DDP customs & import tax in TRY (importVat + customsDuty + handlingFee) */
  customsTax: number;
  regime: CustomsRegime;
  /** Recommended ShipEntegra shippingType (1 = ShipEntegra DDP, 4 = SE IOSS, 5 = UK HMRC) */
  recommendedShippingType: 1 | 4 | 5;
  summaryLabel: string;
  legalNote: string;
}

export const FALLBACK_TRY_RATES: Record<string, number> = {
  TRY: 1,
  USD: 52.05,
  EUR: 55.55,
  GBP: 66.23,
  CHF: 59.88,
  CAD: 35.97,
  AUD: 33.67,
  SEK: 4.93,
  NOK: 5.18,
  RON: 10.33,
};

export function getCountryByCode(code?: string | null): ShippingCountry {
  const upper = (code || "TR").trim().toUpperCase();
  const normalized = upper === "UK" ? "GB" : upper;
  return (
    SHIPPING_COUNTRIES.find((c) => c.code === normalized) ||
    SHIPPING_COUNTRIES[0]
  );
}

/**
 * Formats an approximate TRY amount in the destination country's local currency
 * using live ShipEntegra exchange rates.
 */
export function formatLocalCurrencyEstimate(
  tryAmount: number,
  countryCode: string,
  currencyRates?: Record<string, number>
): string | null {
  const country = getCountryByCode(countryCode);
  if (country.code === "TR") return null;

  const rate =
    currencyRates?.[country.currency] ||
    currencyRates?.[country.defaultInvoiceCurrency] ||
    FALLBACK_TRY_RATES[country.currency] ||
    FALLBACK_TRY_RATES[country.defaultInvoiceCurrency];

  if (!rate || rate <= 0) return null;

  const symbol = currencyRates?.[country.currency]
    ? country.currencySymbol
    : country.defaultInvoiceCurrency === "GBP"
      ? "£"
      : country.defaultInvoiceCurrency === "USD"
        ? "$"
        : "€";

  const converted = tryAmount / rate;
  return `≈ ${symbol}${converted.toFixed(2)}`;
}

/**
 * Calculates destination import VAT, customs duty, and handling fees collected
 * upfront (DDP) per current 2026 international e-commerce customs laws for
 * lighting fixtures (HS 9405.11 / 9405.19) exported from Turkey:
 *
 * - EU (Council Regulation (EU) 2026/382 + Nov 1, 2026 UHF):
 *   * Goods <= €150: €3 flat customs duty + €2 Union Handling Fee per distinct HS subheading,
 *     plus destination EU VAT on (Goods + Shipping + Duty + Handling).
 *   * Goods > €150: 2.7% standard TARIC MFN duty (HS 9405.11/19 metal/LED lighting) + €2 UHF,
 *     plus destination EU VAT on (CIF + Duty + Handling).
 * - UK (GB — HMRC 2026 + UK-Turkey FTA):
 *   * Goods <= £135: 0% customs duty + 20% UK VAT on CIF.
 *   * Goods > £135: 0% customs duty (UKGT 0% MFN on HS 9405.11 LED & 0% under UK-Turkey FTA)
 *     + 20% UK Import VAT on CIF.
 * - Switzerland (CH — Jan 1, 2024 industrial tariff abolition):
 *   * 0% customs duty on HS 9405; 8.1% VAT on CIF; exempt if calculated VAT < CHF 5 (~CHF 62 CIF).
 * - Norway (NO — VOEC): 0% duty on HS 9405 + 25% import VAT on CIF.
 * - USA (US — Aug 29, 2025 $800 de minimis repeal + 2026 tariffs):
 *   * No federal VAT; 3.9% HTS 9405.11.40 base duty + 15% Turkey reciprocal tariff = 18.9% on FOB goods.
 * - Canada (CA): 7% MFN duty on FOB goods + 13% avg GST/HST on (FOB + Duty).
 * - Australia (AU): <= AUD 1,000 -> 0% duty + 10% GST on CIF; > AUD 1,000 -> 5% duty (FOB) + 10% GST (CIF + Duty).
 */
export function calculateCustomsVat(params: {
  countryCode?: string | null;
  itemsNetTotal: number;
  shippingCost: number;
  currencyRates?: Record<string, number>;
  distinctHsCount?: number;
}): CustomsCalculationResult {
  const country = getCountryByCode(params.countryCode);
  const itemsNet = Math.max(0, Number(params.itemsNetTotal) || 0);
  const shipping = Math.max(0, Number(params.shippingCost) || 0);
  const cifBase = itemsNet + shipping;
  const hsLines = Math.max(1, Math.round(Number(params.distinctHsCount) || 1));

  if (country.code === "TR") {
    return {
      vatRate: 0,
      dutyRate: 0,
      importVat: 0,
      customsDuty: 0,
      handlingFee: 0,
      customsTax: 0,
      regime: "TR_DOMESTIC",
      recommendedShippingType: 1,
      summaryLabel: "KDV Dahil",
      legalNote: "Türkiye içi siparişlerde %20 KDV ürün fiyatlarına dahildir.",
    };
  }

  const rates = params.currencyRates || {};
  const eurToTry = rates.EUR || FALLBACK_TRY_RATES.EUR;
  const gbpToTry = rates.GBP || FALLBACK_TRY_RATES.GBP;
  const chfToTry = rates.CHF || FALLBACK_TRY_RATES.CHF;
  const audToTry = rates.AUD || FALLBACK_TRY_RATES.AUD;

  // 1. European Union (2026 Reform: July 1 €3 flat duty <= €150 + Nov 1 €2 UHF)
  if (country.isEu) {
    const itemsEur = itemsNet / eurToTry;
    const handlingFee = Math.round(2 * hsLines * eurToTry);

    if (itemsEur <= 150) {
      const customsDuty = Math.round(3 * hsLines * eurToTry);
      const vatBase = cifBase + customsDuty + handlingFee;
      const importVat = Math.round((vatBase * country.vatRate) / 100);
      return {
        vatRate: country.vatRate,
        dutyRate: 0,
        importVat,
        customsDuty,
        handlingFee,
        customsTax: importVat + customsDuty + handlingFee,
        regime: "EU_LOW_VALUE_2026",
        recommendedShippingType: 1,
        summaryLabel: `AB Gümrük & KDV (%${country.vatRate} + 5€ · DDP)`,
        legalNote: `1 Temmuz 2026 AB Gümrük Reformu uyarınca 150€ altı gönderilerde kalem başına 3€ sabit gümrük vergisi + 2€ AB işlem harcı ve %${country.vatRate} ithalat KDV'si DDP olarak dahildir; kapıda ek vergi ödemezsiniz.`,
      };
    }

    const dutyRate = 2.7; // EU TARIC CN 9405 11 / 9405 19 standard MFN rate
    const customsDuty = Math.round((cifBase * dutyRate) / 100);
    const vatBase = cifBase + customsDuty + handlingFee;
    const importVat = Math.round((vatBase * country.vatRate) / 100);
    return {
      vatRate: country.vatRate,
      dutyRate,
      importVat,
      customsDuty,
      handlingFee,
      customsTax: importVat + customsDuty + handlingFee,
      regime: "EU_STANDARD_2026",
      recommendedShippingType: 1,
      summaryLabel: `AB Gümrük (%${dutyRate}) & KDV (%${country.vatRate} · DDP)`,
      legalNote: `150€ üzeri AB gönderilerinde %${dutyRate} gümrük vergisi, 2€ AB işlem harcı ve %${country.vatRate} ithalat KDV'si ShipEntegra DDP ile peşin ödenir; teslimatta kapıda ekstra vergi çıkmaz.`,
    };
  }

  // 2. United Kingdom (GB — HMRC £135 threshold + UK-Turkey FTA / UKGT 0% on HS 9405.11)
  if (country.code === "GB") {
    const itemsGbp = itemsNet / gbpToTry;
    const importVat = Math.round((cifBase * country.vatRate) / 100);
    if (itemsGbp <= 135) {
      return {
        vatRate: country.vatRate,
        dutyRate: 0,
        importVat,
        customsDuty: 0,
        handlingFee: 0,
        customsTax: importVat,
        regime: "UK_UNDER_135_GBP",
        recommendedShippingType: 1,
        summaryLabel: `İngiltere KDV (%${country.vatRate} · 0% Gümrük · DDP)`,
        legalNote: `İngiltere (UK) £135 altı siparişlerde gümrük vergisi muafiyeti (%0) geçerlidir; %20 Birleşik Krallık KDV'si (UK VAT) ShipEntegra DDP kapsamında dahildir, kapıda ek ücret ödemezsiniz.`,
      };
    }

    return {
      vatRate: country.vatRate,
      dutyRate: 0,
      importVat,
      customsDuty: 0,
      handlingFee: 0,
      customsTax: importVat,
      regime: "UK_OVER_135_GBP",
      recommendedShippingType: 1,
      summaryLabel: `İngiltere İthalat KDV (%${country.vatRate} · 0% Gümrük · DDP)`,
      legalNote: `İngiltere–Türkiye Serbest Ticaret Anlaşması ve UKGT HS 9405.11 tarifesi kapsamında aydınlatma ürünlerinde gümrük vergisi %0'dır. %20 UK İthalat KDV'si ShipEntegra DDP ile dahildir; kapıda ek vergi çıkmaz.`,
    };
  }

  // 3. Switzerland (CH — 0% industrial duty since Jan 1, 2024; 8.1% VAT; exempt if VAT < CHF 5)
  if (country.code === "CH") {
    const rawVat = (cifBase * country.vatRate) / 100;
    const vatChf = rawVat / chfToTry;
    if (vatChf < 5) {
      return {
        vatRate: country.vatRate,
        dutyRate: 0,
        importVat: 0,
        customsDuty: 0,
        handlingFee: 0,
        customsTax: 0,
        regime: "CH_DE_MINIMIS",
        recommendedShippingType: 1,
        summaryLabel: "İsviçre Gümrük & KDV (Muaf · < 5 CHF)",
        legalNote:
          "İsviçre'de sanayi ürünlerinde gümrük vergisi %0'dır ve hesaplanan KDV 5 CHF altında kaldığı için ithalat vergisi muafiyeti uygulanır.",
      };
    }

    const importVat = Math.round(rawVat);
    return {
      vatRate: country.vatRate,
      dutyRate: 0,
      importVat,
      customsDuty: 0,
      handlingFee: 0,
      customsTax: importVat,
      regime: "CH_STANDARD",
      recommendedShippingType: 1,
      summaryLabel: `İsviçre KDV (%${country.vatRate} · 0% Gümrük · DDP)`,
      legalNote:
        "İsviçre'de aydınlatma ürünlerinde gümrük vergisi %0'dır. %8.1 İsviçre ithalat KDV'si ShipEntegra DDP kapsamında dahildir; kapıda ekstra vergi çıkmaz.",
    };
  }

  // 4. Norway (NO — 0% lighting duty + 25% VOEC/Import VAT)
  if (country.code === "NO") {
    const importVat = Math.round((cifBase * country.vatRate) / 100);
    return {
      vatRate: country.vatRate,
      dutyRate: 0,
      importVat,
      customsDuty: 0,
      handlingFee: 0,
      customsTax: importVat,
      regime: "NO_VOEC",
      recommendedShippingType: 1,
      summaryLabel: `Norveç İthalat KDV (%${country.vatRate} · DDP)`,
      legalNote:
        "Norveç gönderilerinde aydınlatma ürünleri gümrük vergisinden muaftır; %25 ithalat KDV'si ShipEntegra DDP ile peşin tahsil edilir.",
    };
  }

  // 5. United States (US — Section 321 $800 de minimis suspended Aug 29, 2025; FOB valuation)
  if (country.code === "US") {
    const dutyRate = 18.9; // 3.9% HTS 9405.11.40 base MFN + 15% Turkey reciprocal tariff
    const customsDuty = Math.round((itemsNet * dutyRate) / 100);
    return {
      vatRate: 0,
      dutyRate,
      importVat: 0,
      customsDuty,
      handlingFee: 0,
      customsTax: customsDuty,
      regime: "US_TARIFF_2026",
      recommendedShippingType: 1,
      summaryLabel: `ABD Gümrük Tarifesi (%${dutyRate} · DDP)`,
      legalNote:
        "ABD $800 muafiyetinin kaldırılması sonrası Türkiye çıkışlı aydınlatma ürünlerine uygulanan %18.9 gümrük tarifesi (FOB) ShipEntegra DDP ile peşin ödenir; ABD'de federal KDV yoktur.",
    };
  }

  // 6. Canada (CA — FOB valuation: 7% MFN duty + 13% avg GST/HST on FOB + Duty)
  if (country.code === "CA") {
    const dutyRate = 7;
    const customsDuty = Math.round((itemsNet * dutyRate) / 100);
    const importVat = Math.round(((itemsNet + customsDuty) * country.vatRate) / 100);
    return {
      vatRate: country.vatRate,
      dutyRate,
      importVat,
      customsDuty,
      handlingFee: 0,
      customsTax: customsDuty + importVat,
      regime: "CA_IMPORT",
      recommendedShippingType: 1,
      summaryLabel: `Kanada Gümrük (%${dutyRate}) & GST/HST (%${country.vatRate} · DDP)`,
      legalNote:
        "Kanada gönderilerinde %7 aydınlatma gümrük vergisi (FOB) ve ortalama %13 GST/HST ShipEntegra DDP ile peşin tahsil edilir.",
    };
  }

  // 7. Australia (AU — <= AUD 1,000: 0% duty + 10% GST; > AUD 1,000: 5% duty on FOB + 10% GST)
  if (country.code === "AU") {
    const itemsAud = itemsNet / audToTry;
    if (itemsAud <= 1000) {
      const importVat = Math.round((cifBase * country.vatRate) / 100);
      return {
        vatRate: country.vatRate,
        dutyRate: 0,
        importVat,
        customsDuty: 0,
        handlingFee: 0,
        customsTax: importVat,
        regime: "AU_LOW_VALUE",
        recommendedShippingType: 1,
        summaryLabel: `Avustralya GST (%${country.vatRate} · 0% Gümrük · DDP)`,
        legalNote:
          "Avustralya 1.000 AUD altı gönderilerde gümrük vergisi %0'dır; %10 GST ShipEntegra DDP ile dahildir.",
      };
    }

    const dutyRate = 5;
    const customsDuty = Math.round((itemsNet * dutyRate) / 100);
    const importVat = Math.round(((cifBase + customsDuty) * country.vatRate) / 100);
    return {
      vatRate: country.vatRate,
      dutyRate,
      importVat,
      customsDuty,
      handlingFee: 0,
      customsTax: customsDuty + importVat,
      regime: "AU_STANDARD",
      recommendedShippingType: 1,
      summaryLabel: `Avustralya Gümrük (%${dutyRate}) & GST (%${country.vatRate} · DDP)`,
      legalNote:
        "Avustralya 1.000 AUD üzeri gönderilerde %5 gümrük vergisi (FOB) ve %10 GST ShipEntegra DDP ile peşin ödenir.",
    };
  }

  // Fallback for any future country
  const importVat = Math.round((cifBase * country.vatRate) / 100);
  return {
    vatRate: country.vatRate,
    dutyRate: 0,
    importVat,
    customsDuty: 0,
    handlingFee: 0,
    customsTax: importVat,
    regime: "EU_STANDARD_2026",
    recommendedShippingType: 1,
    summaryLabel: `Gümrük & İthalat KDV (%${country.vatRate} · DDP)`,
    legalNote: `İthalat vergileri (%${country.vatRate}) ShipEntegra DDP kapsamında dahildir.`,
  };
}
