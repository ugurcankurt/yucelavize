"use client";

import { useEffect, useRef } from "react";
import { GOOGLE_MERCHANT_ID } from "@/lib/google-analytics";

declare global {
  interface Window {
    renderOptIn?: () => void;
    gapi?: {
      load: (moduleName: string, callback: () => void) => void;
      surveyoptin?: {
        render: (params: {
          merchant_id: number;
          order_id: string;
          email: string;
          delivery_country: string;
          estimated_delivery_date: string;
          products?: Array<{ gtin: string }>;
          opt_in_style?:
            | "CENTER_DIALOG"
            | "BOTTOM_RIGHT_DIALOG"
            | "BOTTOM_LEFT_DIALOG"
            | "TOP_RIGHT_DIALOG"
            | "TOP_LEFT_DIALOG"
            | "BOTTOM_TRAY";
        }) => void;
      };
    };
  }
}

export interface GoogleCustomerReviewsOptInProps {
  orderId: string;
  email: string;
  estimatedDeliveryDate: string;
  deliveryCountry?: string;
  gtins?: string[];
}

/**
 * Calculates an estimated delivery date N business days from now (skipping
 * Saturday & Sunday) formatted as YYYY-MM-DD in Europe/Istanbul (UTC+3).
 */
export function getEstimatedDeliveryDate(businessDays = 4): string {
  // Europe/Istanbul is permanently UTC+3
  const nowUtcMs = Date.now();
  const istanbulDate = new Date(nowUtcMs + 3 * 60 * 60 * 1000);

  let added = 0;
  while (added < businessDays) {
    istanbulDate.setUTCDate(istanbulDate.getUTCDate() + 1);
    const day = istanbulDate.getUTCDay(); // 0 = Sun, 6 = Sat
    if (day !== 0 && day !== 6) {
      added += 1;
    }
  }

  const yyyy = istanbulDate.getUTCFullYear();
  const mm = String(istanbulDate.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(istanbulDate.getUTCDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

const GCR_SCRIPT_ID = "google-customer-reviews-platform-js";
const GCR_SCRIPT_SRC =
  "https://apis.google.com/js/platform.js?onload=renderOptIn";

/**
 * Renders the Google Customer Reviews survey opt-in module on the order
 * confirmation view.
 *
 * Docs: https://support.google.com/merchants/answer/14629205
 */
export function GoogleCustomerReviewsOptIn({
  orderId,
  email,
  estimatedDeliveryDate,
  deliveryCountry = "TR",
  gtins,
}: GoogleCustomerReviewsOptInProps) {
  const renderedOrderRef = useRef<string | null>(null);

  useEffect(() => {
    const trimmedOrderId = orderId.trim();
    const trimmedEmail = email.trim();
    const merchantId = Number(GOOGLE_MERCHANT_ID) || 5412367457;

    if (
      !trimmedOrderId ||
      !trimmedEmail ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(estimatedDeliveryDate)
    ) {
      return;
    }

    if (renderedOrderRef.current === trimmedOrderId) {
      return;
    }

    const validGtins = (gtins || [])
      .map((g) => g.trim())
      .filter(Boolean)
      .map((gtin) => ({ gtin }));

    const triggerSurveyOptIn = () => {
      if (renderedOrderRef.current === trimmedOrderId) return;
      if (!window.gapi?.load) return;

      renderedOrderRef.current = trimmedOrderId;
      window.gapi.load("surveyoptin", () => {
        window.gapi?.surveyoptin?.render({
          merchant_id: merchantId,
          order_id: trimmedOrderId,
          email: trimmedEmail,
          delivery_country: deliveryCountry,
          estimated_delivery_date: estimatedDeliveryDate,
          ...(validGtins.length > 0 ? { products: validGtins } : {}),
        });
      });
    };

    window.renderOptIn = triggerSurveyOptIn;

    // If platform.js is already loaded from an earlier visit in this session
    if (window.gapi?.load) {
      triggerSurveyOptIn();
      return;
    }

    // Avoid inserting duplicate script tags
    const existingScript = document.getElementById(
      GCR_SCRIPT_ID
    ) as HTMLScriptElement | null;
    if (existingScript) {
      return;
    }

    const script = document.createElement("script");
    script.id = GCR_SCRIPT_ID;
    script.src = GCR_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
  }, [orderId, email, estimatedDeliveryDate, deliveryCountry, gtins]);

  return null;
}
