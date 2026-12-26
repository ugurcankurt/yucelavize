"use client";

import { useActionState, useEffect, useRef } from "react";
import { subscribeNewsletter, NewsletterState } from "@/app/actions/newsletter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { trackGAEvent, setGoogleUserData } from "@/lib/google-analytics";
import { trackMetaEvent } from "@/lib/meta-pixel";

const initialState: NewsletterState = {};

export function NewsletterForm() {
  const [state, formAction, isPending] = useActionState(subscribeNewsletter, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) {
      if (!state.suppressed) {
        const form = formRef.current;
        if (form) {
          const fd = new FormData(form);
          setGoogleUserData({
            email: (fd.get("email") as string) || undefined,
          });
        }
        trackGAEvent("newsletter_signup", { location: "footer" });
        trackMetaEvent("Lead", { content_category: "Newsletter" });
      }
      formRef.current?.reset();
    }
  }, [state.success, state.suppressed]);

  return (
    <div className="w-full">
      <form ref={formRef} action={formAction} className="flex w-full items-center gap-2 mb-3">
        {/* Honeypot anti-spam field */}
        <input
          type="text"
          name="company"
          tabIndex={-1}
          autoComplete="off"
          className="hidden"
          aria-hidden="true"
        />
        <Input
          type="email"
          name="email"
          placeholder="eposta@adresiniz.com"
          className="flex-1 rounded-full bg-background/50 px-5 shadow-none focus-visible:ring-1 border-border/60"
          required
        />
        <Button
          type="submit"
          disabled={isPending}
          className="rounded-full px-8 text-[13px]"
        >
          {isPending ? "..." : "Listeye Katıl"}
        </Button>
      </form>
      {state.success && (
        <p className="text-xs font-medium text-success mb-2">
          Bültenimize başarıyla abone oldunuz!
        </p>
      )}
      {state.error && (
        <p className="text-xs font-medium text-destructive mb-2">
          {state.error}
        </p>
      )}
    </div>
  );
}
