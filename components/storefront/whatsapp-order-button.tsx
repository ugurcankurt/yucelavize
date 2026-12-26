"use client";

import { Button } from "@/components/ui/button";
import { MessageCircle } from "lucide-react";
import { trackMetaEvent } from "@/lib/meta-pixel";
import { trackGAEvent } from "@/lib/google-analytics";
import { appendRefToWhatsAppMessage } from "@/lib/ad-attribution";

interface WhatsAppOrderButtonProps {
  productName: string;
  selectedVariation?: string;
  productUrl?: string;
  disabled?: boolean;
}

export function WhatsAppOrderButton({
  productName,
  selectedVariation,
  productUrl,
  disabled,
}: WhatsAppOrderButtonProps) {
  const handleWhatsAppClick = () => {
    const displayName = selectedVariation
      ? `${productName} (${selectedVariation})`
      : productName;

    // Track WhatsApp intent separately from confirmed form leads
    trackMetaEvent("Lead", {
      content_name: displayName,
      content_category: "WhatsApp Order"
    });
    trackGAEvent("whatsapp_click", {
      location: "product_page",
      item_name: displayName,
    });

    const phoneNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "905431543457";

    // We send a specific trigger phrase so the WhatsApp bot (Webhook) can catch it and send the Flow
    const baseMessage = `Merhaba, "${displayName}" ürünü için hızlı sipariş oluşturmak istiyorum. (Sipariş başlat)`;
    const message = appendRefToWhatsAppMessage(baseMessage);

    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank");
  };

  return (
    <Button 
      onClick={handleWhatsAppClick}
      disabled={disabled}
      className="w-full bg-[#25D366] hover:bg-[#128C7E] text-white font-bold text-sm sm:text-base min-h-13 sm:min-h-14 h-auto py-3 px-4 flex items-center justify-center gap-2 rounded-xl transition-all shadow-md hover:shadow-lg mt-1 whitespace-normal text-center leading-snug"
    >
      <MessageCircle className="w-5 h-5 shrink-0" />
      <span>WhatsApp&apos;tan Sor veya Sipariş Ver</span>
    </Button>
  );
}
