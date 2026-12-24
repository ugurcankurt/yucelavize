"use client";

import { useState } from "react";
import { Share2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";

export function ProductShareButton({
  title,
  url,
}: {
  title: string;
  url: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `${title} | Yücel Avize`,
          url,
        });
        return;
      } catch {
        // User cancelled or share failed; fall back to copy
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.add({
        title: "Bağlantı Kopyalandı",
        description: "Ürün bağlantısı panoya kopyalandı, kolayca paylaşabilirsiniz.",
        type: "success",
      } as any);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.add({
        title: "Hata",
        description: "Bağlantı kopyalanamadı.",
        type: "error",
      } as any);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      onClick={handleShare}
      className="h-10 w-10 rounded-full shrink-0 border-border/80 hover:border-primary/50"
      title="Ürünü Paylaş"
      aria-label="Ürünü Paylaş"
    >
      {copied ? (
        <Check className="w-4 h-4 text-success" />
      ) : (
        <Share2 className="w-4 h-4" />
      )}
    </Button>
  );
}
