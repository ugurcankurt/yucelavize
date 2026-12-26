"use client";

import { useActionState, useEffect, useRef } from "react";
import { submitContactForm, ContactFormState } from "@/app/actions/contact";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { trackGAEvent, setGoogleUserData } from "@/lib/google-analytics";
import { trackMetaEvent } from "@/lib/meta-pixel";

const initialState: ContactFormState = {};

export function ContactForm() {
  const [state, formAction, isPending] = useActionState(submitContactForm, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) {
      if (!state.suppressed) {
        const form = formRef.current;
        if (form) {
          const fd = new FormData(form);
          const fullName = ((fd.get("name") as string) || "").trim();
          const nameParts = fullName.split(/\s+/).filter(Boolean);
          setGoogleUserData({
            email: (fd.get("email") as string) || undefined,
            phone: (fd.get("phone") as string) || undefined,
            firstName: nameParts[0],
            lastName: nameParts.slice(1).join(" ") || undefined,
          });
        }
        trackGAEvent("contact_form_submit", { lead_source: "contact_form" });
        trackMetaEvent("Lead", { content_category: "Contact Form" });
      }
      formRef.current?.reset();
    }
  }, [state.success, state.suppressed]);

  return (
    <form ref={formRef} action={formAction} className="space-y-6">
      {/* Honeypot anti-spam field */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      {state.success && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-success/10 border border-success/20 text-success text-sm font-medium">
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Mesajınız başarıyla iletildi!</p>
            <p className="text-xs opacity-90 mt-0.5">
              Ekibimiz en kısa sürede size dönüş yapacaktır.
            </p>
          </div>
        </div>
      )}

      {state.error && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm font-medium">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{state.error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">İsim Soyisim</Label>
          <Input type="text" id="name" name="name" placeholder="İsim Soyisim" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">E-posta *</Label>
          <Input type="email" id="email" name="email" placeholder="E-posta" required />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="phone">Telefon Numarası *</Label>
          <Input type="tel" id="phone" name="phone" placeholder="Telefon Numarası" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="orderNo">Sipariş Numarası (Varsa)</Label>
          <Input type="text" id="orderNo" name="orderNo" placeholder="Sipariş Numarası (Varsa)" />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="message">Mesajınız *</Label>
        <Textarea
          id="message"
          name="message"
          placeholder="Mesajınız"
          rows={6}
          className="resize-y"
          required
          minLength={10}
        />
      </div>

      <Button type="submit" disabled={isPending} className="w-full md:w-auto">
        {isPending ? "Gönderiliyor..." : "Gönder"}
      </Button>
    </form>
  );
}
