export interface ShippingCountry {
  code: string; // ISO 3166-1 alpha-2
  name: string;
  flag: string;
  isEu: boolean;
  /** Standard destination import VAT rate (%) collected upfront for DDP. 0 for TR (included in price). */
  vatRate: number;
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
    phonePlaceholder: "05XX XXX XX XX",
    postalPlaceholder: "34295",
  },
  // Yoğun Türk diasporası bulunan başlıca Avrupa ülkeleri
  {
    code: "DE",
    name: "Almanya (Deutschland)",
    flag: "🇩🇪",
    isEu: true,
    vatRate: 19,
    phonePlaceholder: "+49 170 1234567",
    postalPlaceholder: "10115",
  },
  {
    code: "NL",
    name: "Hollanda (Nederland)",
    flag: "🇳🇱",
    isEu: true,
    vatRate: 21,
    phonePlaceholder: "+31 6 12345678",
    postalPlaceholder: "1012 JS",
  },
  {
    code: "FR",
    name: "Fransa (France)",
    flag: "🇫🇷",
    isEu: true,
    vatRate: 20,
    phonePlaceholder: "+33 6 12 34 56 78",
    postalPlaceholder: "75001",
  },
  {
    code: "BE",
    name: "Belçika (België / Belgique)",
    flag: "🇧🇪",
    isEu: true,
    vatRate: 21,
    phonePlaceholder: "+32 470 12 34 56",
    postalPlaceholder: "1000",
  },
  {
    code: "AT",
    name: "Avusturya (Österreich)",
    flag: "🇦🇹",
    isEu: true,
    vatRate: 20,
    phonePlaceholder: "+43 660 1234567",
    postalPlaceholder: "1010",
  },
  {
    code: "CH",
    name: "İsviçre (Schweiz / Suisse)",
    flag: "🇨🇭",
    isEu: false,
    vatRate: 8.1,
    phonePlaceholder: "+41 79 123 45 67",
    postalPlaceholder: "8001",
  },
  {
    code: "GB",
    name: "Birleşik Krallık (United Kingdom)",
    flag: "🇬🇧",
    isEu: false,
    vatRate: 20,
    phonePlaceholder: "+44 7700 900123",
    postalPlaceholder: "SW1A 1AA",
  },
  {
    code: "DK",
    name: "Danimarka (Danmark)",
    flag: "🇩🇰",
    isEu: true,
    vatRate: 25,
    phonePlaceholder: "+45 20 12 34 56",
    postalPlaceholder: "1050",
  },
  {
    code: "SE",
    name: "İsveç (Sverige)",
    flag: "🇸🇪",
    isEu: true,
    vatRate: 25,
    phonePlaceholder: "+46 70 123 45 67",
    postalPlaceholder: "111 22",
  },
  {
    code: "NO",
    name: "Norveç (Norge)",
    flag: "🇳🇴",
    isEu: false,
    vatRate: 25,
    phonePlaceholder: "+47 412 34 567",
    postalPlaceholder: "0150",
  },
  {
    code: "IT",
    name: "İtalya (Italia)",
    flag: "🇮🇹",
    isEu: true,
    vatRate: 22,
    phonePlaceholder: "+39 320 1234567",
    postalPlaceholder: "00118",
  },
  {
    code: "ES",
    name: "İspanya (España)",
    flag: "🇪🇸",
    isEu: true,
    vatRate: 21,
    phonePlaceholder: "+34 612 34 56 78",
    postalPlaceholder: "28001",
  },
  {
    code: "LU",
    name: "Lüksemburg (Luxembourg)",
    flag: "🇱🇺",
    isEu: true,
    vatRate: 17,
    phonePlaceholder: "+352 621 123 456",
    postalPlaceholder: "L-1111",
  },
  {
    code: "PL",
    name: "Polonya (Polska)",
    flag: "🇵🇱",
    isEu: true,
    vatRate: 23,
    phonePlaceholder: "+48 501 234 567",
    postalPlaceholder: "00-001",
  },
  {
    code: "CZ",
    name: "Çekya (Česko)",
    flag: "🇨🇿",
    isEu: true,
    vatRate: 21,
    phonePlaceholder: "+420 601 123 456",
    postalPlaceholder: "110 00",
  },
  {
    code: "GR",
    name: "Yunanistan (Greece)",
    flag: "🇬🇷",
    isEu: true,
    vatRate: 24,
    phonePlaceholder: "+30 691 234 5678",
    postalPlaceholder: "105 52",
  },
  {
    code: "BG",
    name: "Bulgaristan (Bulgaria)",
    flag: "🇧🇬",
    isEu: true,
    vatRate: 20,
    phonePlaceholder: "+359 88 123 4567",
    postalPlaceholder: "1000",
  },
  {
    code: "RO",
    name: "Romanya (România)",
    flag: "🇷🇴",
    isEu: true,
    vatRate: 19,
    phonePlaceholder: "+40 721 234 567",
    postalPlaceholder: "010011",
  },
  {
    code: "HU",
    name: "Macaristan (Magyarország)",
    flag: "🇭🇺",
    isEu: true,
    vatRate: 27,
    phonePlaceholder: "+36 20 123 4567",
    postalPlaceholder: "1051",
  },
  {
    code: "IE",
    name: "İrlanda (Ireland)",
    flag: "🇮🇪",
    isEu: true,
    vatRate: 23,
    phonePlaceholder: "+353 85 123 4567",
    postalPlaceholder: "D02 X285",
  },
  {
    code: "FI",
    name: "Finlandiya (Suomi)",
    flag: "🇫🇮",
    isEu: true,
    vatRate: 25.5,
    phonePlaceholder: "+358 40 123 4567",
    postalPlaceholder: "00100",
  },
  {
    code: "PT",
    name: "Portekiz (Portugal)",
    flag: "🇵🇹",
    isEu: true,
    vatRate: 23,
    phonePlaceholder: "+351 912 345 678",
    postalPlaceholder: "1100-148",
  },
  {
    code: "US",
    name: "ABD (United States)",
    flag: "🇺🇸",
    isEu: false,
    vatRate: 10,
    requiresState: true,
    phonePlaceholder: "+1 212 555 0199",
    postalPlaceholder: "10001",
  },
  {
    code: "CA",
    name: "Kanada (Canada)",
    flag: "🇨🇦",
    isEu: false,
    vatRate: 13,
    requiresState: true,
    phonePlaceholder: "+1 416 555 0199",
    postalPlaceholder: "M5V 2T6",
  },
  {
    code: "AU",
    name: "Avustralya (Australia)",
    flag: "🇦🇺",
    isEu: false,
    vatRate: 10,
    phonePlaceholder: "+61 412 345 678",
    postalPlaceholder: "2000",
  },
];

export function getCountryByCode(code?: string | null): ShippingCountry {
  const upper = (code || "TR").trim().toUpperCase();
  return (
    SHIPPING_COUNTRIES.find((c) => c.code === upper) || SHIPPING_COUNTRIES[0]
  );
}

/**
 * Calculates destination import VAT / customs tax collected upfront (DDP)
 * on the CIF value (discounted items subtotal + international shipping cost).
 * Returns 0 for Turkey (domestic prices already include Turkish VAT).
 */
export function calculateCustomsVat(params: {
  countryCode?: string | null;
  itemsNetTotal: number;
  shippingCost: number;
}): {
  vatRate: number;
  customsTax: number;
} {
  const country = getCountryByCode(params.countryCode);
  if (country.code === "TR" || country.vatRate <= 0) {
    return { vatRate: 0, customsTax: 0 };
  }

  const cifBase = Math.max(0, Number(params.itemsNetTotal) + Number(params.shippingCost));
  const customsTax = Math.round((cifBase * country.vatRate) / 100);
  return {
    vatRate: country.vatRate,
    customsTax,
  };
}
