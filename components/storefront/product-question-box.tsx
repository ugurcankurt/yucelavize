"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import {
  submitProductQuestion,
  ProductQuestionState,
} from "@/app/actions/product-question";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { HelpCircle, CheckCircle2, ChevronDown } from "lucide-react";
import { trackGAEvent, setGoogleUserData } from "@/lib/google-analytics";
import { trackMetaEvent } from "@/lib/meta-pixel";

const initialState: ProductQuestionState = {};

export function ProductQuestionBox({
  productName,
  productUrl,
  productSku,
}: {
  productName: string;
  productUrl: string;
  productSku?: string | null;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [state, formAction, isPending] = useActionState(
    submitProductQuestion,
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
          const name = ((fd.get("name") as string) || "").trim();
          const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
          const nameParts = name.split(/\s+/).filter(Boolean);
          setGoogleUserData({
            email: isEmail ? contact : undefined,
            phone: !isEmail ? contact : undefined,
            firstName: nameParts[0],
            lastName: nameParts.slice(1).join(" ") || undefined,
          });
        }
        trackGAEvent("product_question_submit", {
          lead_source: "product_question",
          item_name: productName,
        });
        trackMetaEvent("Lead", {
          content_name: productName,
          content_category: "Product Question",
        });
      }
      formRef.current?.reset();
    }
  }, [state.success, state.suppressed, productName]);

  return (
    <div className="mt-6 rounded-2xl border border-border/70 bg-card overflow-hidden">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-muted/30 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2.5">
          <HelpCircle className="w-5 h-5 text-primary shrink-0" />
          <div>
            <p className="text-sm font-bold text-foreground">
              Bu Ürün Hakkında Soru Sor
            </p>
            <p className="text-xs text-muted-foreground">
              Ölçü, boy kısaltma, ampul veya montaj hakkında uzmanımıza danışın
            </p>
          </div>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-muted-foreground transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="px-5 pb-5 pt-2 border-t border-border/50 animate-in fade-in duration-200">
          {state.success ? (
            <div className="p-4 rounded-xl bg-success/10 border border-success/20 text-success flex items-start gap-2.5 text-sm font-medium">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Sorunuz iletildi!</p>
                <p className="text-xs opacity-90 mt-0.5">
                  Aydınlatma uzmanlarımız en kısa sürede size dönüş yapacaktır.
                </p>
              </div>
            </div>
          ) : (
            <form ref={formRef} action={formAction} className="space-y-3 mt-2">
              <input type="hidden" name="productName" value={productName} />
              <input type="hidden" name="productUrl" value={productUrl} />
              <input type="hidden" name="productSku" value={productSku || ""} />
              <input
                type="text"
                name="hp"
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
                aria-hidden="true"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  name="name"
                  placeholder="Adınız (İsteğe bağlı)"
                  className="h-10 rounded-xl bg-muted/40 text-sm"
                />
                <Input
                  name="contact"
                  placeholder="E-posta veya Telefon *"
                  className="h-10 rounded-xl bg-muted/40 text-sm"
                  required
                />
              </div>
              <Textarea
                name="question"
                placeholder="Örn: Bu avizenin kablo boyu kısaltılabiliyor mu? 25 m² salon için yeterli olur mu?"
                rows={3}
                className="rounded-xl bg-muted/40 text-sm resize-none"
                required
                minLength={6}
              />

              {state.error && (
                <p className="text-xs font-medium text-destructive">
                  {state.error}
                </p>
              )}

              <Button
                type="submit"
                disabled={isPending}
                className="w-full sm:w-auto rounded-xl px-6 font-bold"
              >
                {isPending ? "Gönderiliyor..." : "Soruyu Gönder"}
              </Button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
