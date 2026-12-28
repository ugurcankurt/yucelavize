export const GA_TRACKING_ID =
  process.env.NEXT_PUBLIC_GA_ID || "G-BWR4LR7D1T";
export const GOOGLE_ADS_ID =
  process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || "AW-18395561367";
export const GOOGLE_ADS_PURCHASE_SEND_TO =
  process.env.NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_SEND_TO ||
  "AW-18395561367/xZnQCLiWrNUdEJf718NE";
export const GOOGLE_MERCHANT_ID =
  process.env.NEXT_PUBLIC_GOOGLE_MERCHANT_ID || "5412367457";

declare global {
  interface Window {
    gtag: (...args: any[]) => void;
    dataLayer: any[];
  }
}

export interface EnhancedUserData {
  email?: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  street?: string;
  city?: string;
  region?: string;
  postalCode?: string;
  country?: string;
}

export interface GoogleEcommerceItem {
  item_id: string;
  item_name: string;
  price: number;
  quantity: number;
  item_variant?: string;
  item_category?: string;
  item_brand?: string;
}

/**
 * Normalizes Turkish / international phone numbers to E.164 (+905XXXXXXXXX)
 * as required by Google Ads Enhanced Conversions.
 */
export function normalizePhoneE164(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  const digits = raw.replace(/\D/g, "");
  if (!digits || digits.length < 10) return undefined;

  if (digits.startsWith("00") && digits.length >= 12) {
    return `+${digits.slice(2)}`;
  }
  if (digits.startsWith("90") && digits.length === 12) {
    return `+${digits}`;
  }
  if (digits.startsWith("0") && digits.length === 11) {
    return `+90${digits.slice(1)}`;
  }
  if (digits.length === 10) {
    return `+90${digits}`;
  }
  return `+${digits}`;
}

function buildGoogleUserData(
  userData?: EnhancedUserData
): Record<string, any> | undefined {
  if (!userData) return undefined;
  const payload: Record<string, any> = {};

  const email = userData.email?.trim().toLowerCase();
  if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    payload.email = email;
  }

  const phone = normalizePhoneE164(userData.phone);
  if (phone) {
    payload.phone_number = phone;
  }

  const address: Record<string, string> = {};
  if (userData.firstName?.trim()) address.first_name = userData.firstName.trim();
  if (userData.lastName?.trim()) address.last_name = userData.lastName.trim();
  if (userData.street?.trim()) address.street = userData.street.trim();
  if (userData.city?.trim()) address.city = userData.city.trim();
  if (userData.region?.trim()) address.region = userData.region.trim();
  if (userData.postalCode?.trim()) address.postal_code = userData.postalCode.trim();
  if (Object.keys(address).length > 0) {
    address.country = userData.country?.trim() || "TR";
    payload.address = address;
  }

  return Object.keys(payload).length > 0 ? payload : undefined;
}

function isAdminPath(): boolean {
  return (
    typeof window !== "undefined" &&
    window.location.pathname.startsWith("/admin")
  );
}

export const setGoogleUserData = (userData?: EnhancedUserData) => {
  if (typeof window === "undefined" || !window.gtag || isAdminPath()) return;
  const normalized = buildGoogleUserData(userData);
  if (!normalized) return;
  window.gtag("set", "user_data", normalized);
};

export const trackGAEvent = (
  eventName: string,
  params?: Record<string, any>
) => {
  if (typeof window === "undefined" || !window.gtag || isAdminPath()) return;
  window.gtag("event", eventName, params);
};

export interface GoogleAdsPurchaseParams {
  transactionId: string;
  value: number;
  currency?: string;
  shipping?: number;
  discount?: number;
  coupon?: string;
  items?: GoogleEcommerceItem[];
  userData?: EnhancedUserData;
}

/**
 * Fires native Google Ads Purchase conversion (Primary for ROAS bidding)
 * with Enhanced Conversions user_data and optional Merchant Center cart data,
 * plus the standard GA4 purchase event routed specifically to GA4.
 */
export const trackPurchaseConversion = ({
  transactionId,
  value,
  currency = "TRY",
  shipping = 0,
  discount,
  coupon,
  items = [],
  userData,
}: GoogleAdsPurchaseParams) => {
  if (typeof window === "undefined" || !window.gtag || isAdminPath()) return;

  // 1. Attach normalized user_data for Google Ads Enhanced Conversions
  setGoogleUserData(userData);

  // 2. Native Google Ads Purchase conversion
  const adsPayload: Record<string, any> = {
    send_to: GOOGLE_ADS_PURCHASE_SEND_TO,
    value,
    currency,
    transaction_id: transactionId,
  };

  if (typeof discount === "number" && discount > 0) {
    adsPayload.discount = discount;
  }

  if (items.length > 0) {
    adsPayload.items = items.map((item) => ({
      id: item.item_id,
      price: item.price,
      quantity: item.quantity,
    }));
  }

  if (GOOGLE_MERCHANT_ID) {
    adsPayload.aw_merchant_id = Number(GOOGLE_MERCHANT_ID) || GOOGLE_MERCHANT_ID;
    adsPayload.aw_feed_country = "TR";
    adsPayload.aw_feed_language = "tr";
  }

  window.gtag("event", "conversion", adsPayload);

  // 3. Standard GA4 purchase event (explicitly routed to GA4 property)
  window.gtag("event", "purchase", {
    send_to: GA_TRACKING_ID,
    transaction_id: transactionId,
    value,
    currency,
    ...(coupon ? { coupon } : {}),
    ...(typeof discount === "number" && discount > 0 ? { discount } : {}),
    shipping,
    items,
  });
};
