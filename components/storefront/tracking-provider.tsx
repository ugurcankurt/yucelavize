"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { trackGAEvent } from "@/lib/google-analytics";
import {
  captureAndPersistAdAttribution,
  decorateWhatsAppHref,
} from "@/lib/ad-attribution";

export function TrackingProvider() {
  const pathname = usePathname();
  const [consentGranted, setConsentGranted] = useState(false);
  const initialPageTrackedRef = useRef(false);

  useEffect(() => {
    const checkConsent = () => {
      const consent = localStorage.getItem("yucelavize-cookie-consent");
      setConsentGranted(consent === "granted");
    };

    // Check on mount
    checkConsent();

    // Listen for changes
    window.addEventListener("cookie-consent-changed", checkConsent);
    return () => {
      window.removeEventListener("cookie-consent-changed", checkConsent);
    };
  }, []);

  useEffect(() => {
    if (consentGranted) {
      // @ts-expect-error - Library lacks typescript definitions
      import("meta-capi-param-builder-clientjs")
        .then((clientParamBuilder) => {
          // Process and collect fbc, fbp, and client ip parameters into cookies
          clientParamBuilder.processAndCollectAllParams(window.location.href).catch(console.error);
        })
        .catch(console.error);
    }
  }, [consentGranted]);

  // Capture Google Ads / UTM attribution on mount, navigation, and consent grant
  useEffect(() => {
    captureAndPersistAdAttribution();
  }, [pathname, consentGranted]);

  // Delegated click listener for tel:, wa.me, and mailto: contact links across storefront
  useEffect(() => {
    const handleContactLinkClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;

      const href = anchor.getAttribute("href") || "";
      const isWhatsApp =
        href.includes("wa.me/") || href.includes("api.whatsapp.com/");

      // Automatically attach [Ref: YA-XXXX] to WhatsApp links for ad visitors
      if (isWhatsApp) {
        const decorated = decorateWhatsAppHref(anchor.href);
        if (decorated !== anchor.href) {
          anchor.href = decorated;
        }
      }

      if (anchor.dataset.trackedLink === "true") return;

      if (href.startsWith("tel:")) {
        trackGAEvent("phone_click", { link_location: pathname || "/" });
      } else if (isWhatsApp) {
        trackGAEvent("whatsapp_click", { link_location: pathname || "/" });
      } else if (href.startsWith("mailto:")) {
        trackGAEvent("email_click", { link_location: pathname || "/" });
      }
    };

    document.addEventListener("click", handleContactLinkClick);
    return () => {
      document.removeEventListener("click", handleContactLinkClick);
    };
  }, [pathname]);

  useEffect(() => {
    if (!consentGranted) return;
    if (!initialPageTrackedRef.current) {
      initialPageTrackedRef.current = true;
      return;
    }
    if (typeof window !== "undefined" && (window as any).fbq) {
      (window as any).fbq("track", "PageView");
    }
  }, [pathname, consentGranted]);

  if (!consentGranted) {
    return null; // Do not render tracking scripts if consent is not granted
  }

  const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID;

  return (
    <>      {/* Meta Pixel */}
      {PIXEL_ID && (
        <>
          <Script id="meta-pixel" strategy="afterInteractive">
            {`
              !function(f,b,e,v,n,t,s)
              {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)}(window, document,'script',
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '${PIXEL_ID}');
              fbq('track', 'PageView');
            `}
          </Script>
          <noscript>
            <img
              height="1"
              width="1"
              style={{ display: "none" }}
              src={`https://www.facebook.com/tr?id=${PIXEL_ID}&ev=PageView&noscript=1`}
              alt=""
            />
          </noscript>
        </>
      )}
    </>
  );
}
