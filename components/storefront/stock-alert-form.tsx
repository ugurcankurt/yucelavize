"use client";

import { useActionState, useEffect, useRef } from "react";
import { requestStockAlert, StockAlertState } from "@/app/actions/stock-alert";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Bell, CheckCircle2 } from "lucide-react";
import { trackGAEvent, setGoogleUserData } from "@/lib/google-analytics";
import { trackMetaEvent } from "@/lib/meta-pixel";

const initialState: StockAlertState = {};

export function StockAlertForm({
  productName,
  productSlug,
}: {
  productName: string;
  productSlug: string;
}) {
  const [state, formAction, isPending] = useActionState(
    requestStockAlert,
    initialState
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) {
      if (!state.suppressed) {
        const form = formRef.current;
        if (form) {
          const fd = new FormData(form);
          const contact = ((fd.get("contact") as string) || "").trim();
          const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
          setGoogleUserData({
            email: isEmail ? contact : undefined,
            phone: !isEmail ? contact : undefined,
          });
        }
        trackGAEvent("stock_alert_submit", {
          item_name: productName,
          item_slug: productSlug,
        });
        trackMetaEvent("Lead", {
          content_name: productName,
          content_category: "Stock Alert",
        });
      }
      formRef.current?.reset();
    }
  }, [state.success, state.suppressed, productName, productSlug]);

  if (state.success) {
    return (
      <div className="p-4 rounded-xl bg-success/10 border border-success/20 text-success flex items-start gap-2.5 text-sm font-medium">
        <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold">Talebiniz alındı!</p>
          <p className="text-xs opacity-90 mt-0.5">
            Bu ürün tekrar stoğa girdiğinde size haber vereceğiz.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 rounded-xl bg-background border border-border space-y-3">
      <div className="flex items-center gap-2 text-sm font-bold text-foreground">
        <Bell className="w-4 h-4 text-primary" />
        <span>Stok Gelince Haber Ver</span>
      </div>
      <p className="text-xs text-muted-foreground">
        Ürün şu an tükendi. E-posta veya telefon numaranızı bırakın, stoğa girince ilk size haber verelim.
      </p>
      <form ref={formRef} action={formAction} className="flex gap-2">
        <input type="hidden" name="productName" value={productName} />
        <input type="hidden" name="productSlug" value={productSlug} />
        <input
          type="text"
          name="hp"
          tabIndex={-1}
          autoComplete="off"
          className="hidden"
          aria-hidden="true"
        />
        <Input
          name="contact"
          placeholder="E-posta veya telefon..."
          className="h-10 rounded-xl bg-muted/50 text-sm"
          required
        />
        <Button
          type="submit"
          disabled={isPending}
          className="h-10 px-4 rounded-xl font-bold shrink-0"
        >
          {isPending ? "..." : "Haber Ver"}
        </Button>
      </form>
      {state.error && (
        <p className="text-xs text-destructive font-medium">{state.error}</p>
      )}
    </div>
  );
}
