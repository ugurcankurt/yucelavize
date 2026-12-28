"use client";

import Script from "next/script";
import { GOOGLE_MERCHANT_ID } from "@/lib/google-analytics";

declare global {
  interface Window {
    merchantwidget?: {
      start: (config: {
        merchant_id: number;
        position?: "RIGHT_BOTTOM" | "LEFT_BOTTOM";
        region?: string;
        sideMargin?: number;
        bottomMargin?: number;
        mobileSideMargin?: number;
        mobileBottomMargin?: number;
      }) => void;
    };
  }
}

let hasStartedMerchantWidget = false;

/**
 * Loads and starts the Google Customer Reviews Store Widget (Badge) across
 * storefront pages only (excluded from /admin).
 *
 * Docs: https://support.google.com/merchants/answer/14632921
 */
export function GoogleCustomerReviewsBadge() {
  const startWidget = () => {
    if (hasStartedMerchantWidget) return;
    if (typeof window === "undefined" || !window.merchantwidget?.start) return;

    hasStartedMerchantWidget = true;
    const merchantId = Number(GOOGLE_MERCHANT_ID) || 5412367457;

    window.merchantwidget.start({
      merchant_id: merchantId,
      position: "RIGHT_BOTTOM",
      region: "TR",
      sideMargin: 24,
      bottomMargin: 24,
      mobileSideMargin: 16,
      mobileBottomMargin: 100,
    });
  };

  return (
    <Script
      id="merchantWidgetScript"
      src="https://www.gstatic.com/shopping/merchant/merchantwidget.js"
      strategy="lazyOnload"
      onReady={startWidget}
    />
  );
}
