"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import {
  submitProjectInquiry,
  type ProjectInquiryState,
} from "@/app/actions/project-inquiry";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { CheckCircle2, AlertCircle, MessageCircle, Send } from "lucide-react";
import { trackGAEvent, setGoogleUserData } from "@/lib/google-analytics";
import { trackMetaEvent } from "@/lib/meta-pixel";

const initialState: ProjectInquiryState = {};

const PROJECT_TYPES = [
  "Villa / Dubleks Galeri Boşluğu",
  "Otel Lobisi & Konaklama Projesi",
  "Restoran / Cafe / Fine Dining",
  "Düğün Salonu / Balo Salonu",
  "Ofis / Showroom / Ticari Mekan",
  "İç Mimarlık Özel İmalat (Bespoke)",
  "Özel Ölçü Konut / Salon",
];

export function ProjectInquiryForm() {
  const [state, formAction, isPending] = useActionState(
    submitProjectInquiry,
    initialState
  );
  const formRef = useRef<HTMLFormElement>(null);
  const [projectType, setProjectType] = useState(PROJECT_TYPES[0]);
  const [dimensions, setDimensions] = useState("");
  const [city, setCity] = useState("");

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
        trackGAEvent("project_inquiry_submit", {
          lead_source: "ozel_tasarim_avize_page",
          project_type: projectType,
        });
        trackMetaEvent("Lead", {
          content_category: "Architectural Project Inquiry",
          content_name: projectType,
        });
      }
      formRef.current?.reset();
      setDimensions("");
      setCity("");
    }
  }, [state.success, state.suppressed, projectType]);

  const whatsappBriefText = encodeURIComponent(
    [
      "Merhaba Yücel Avize Proje Ekibi,",
      `Özel tasarım / mimari avize projem için bilgi ve teklif almak istiyorum.`,
      `• Proje Türü: ${projectType}`,
      dimensions ? `• Tavan / Alan Ölçüsü: ${dimensions}` : null,
      city ? `• Şehir / Ülke: ${city}` : null,
    ]
      .filter(Boolean)
      .join("\n")
  );

  return (
    <form ref={formRef} action={formAction} className="space-y-5">
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      {state.success && (
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-success/10 border border-success/20 text-success text-sm font-medium">
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Proje talebiniz proje ekibimize ulaştı!</p>
            <p className="text-xs opacity-90 mt-0.5">
              Mimari aydınlatma uzmanlarımız en kısa sürede sizinle iletişime
              geçecektir. Çizim veya mekan fotoğrafı paylaşmak isterseniz
              WhatsApp hattımızdan da iletebilirsiniz.
            </p>
          </div>
        </div>
      )}

      {state.error && (
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-destructive/10 border border-destructive/20 text-destructive text-sm font-medium">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{state.error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="proj-name">Ad Soyad *</Label>
          <Input
            id="proj-name"
            name="name"
            type="text"
            placeholder="Örn. Ahmet Yılmaz"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="proj-company">Firma / Mimarlık Ofisi</Label>
          <Input
            id="proj-company"
            name="company"
            type="text"
            placeholder="Varsa ofis veya işletme adı"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="proj-phone">Telefon / WhatsApp *</Label>
          <Input
            id="proj-phone"
            name="phone"
            type="tel"
            placeholder="05XX XXX XX XX"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="proj-email">E-posta *</Label>
          <Input
            id="proj-email"
            name="email"
            type="email"
            placeholder="ornek@alanadi.com"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="proj-type">Proje Türü *</Label>
          <select
            id="proj-type"
            name="projectType"
            value={projectType}
            onChange={(e) => setProjectType(e.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {PROJECT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="proj-city">Şehir / Ülke</Label>
          <Input
            id="proj-city"
            name="city"
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Örn. İstanbul, Ankara, Londra..."
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="proj-dimensions">
          Tavan Yüksekliği &amp; Alan Ölçüsü
        </Label>
        <Input
          id="proj-dimensions"
          name="dimensions"
          type="text"
          value={dimensions}
          onChange={(e) => setDimensions(e.target.value)}
          placeholder="Örn. 5.5 m tavan yüksekliği, 3x3 m galeri boşluğu veya 120 m² lobi"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="proj-message">
          Proje Detayları, Malzeme / Renk Tercihi ve Teslim Hedefi *
        </Label>
        <Textarea
          id="proj-message"
          name="message"
          rows={5}
          className="resize-y"
          required
          minLength={15}
          placeholder="İstediğiniz tarz (dokulu cam, kristal şelale, modern gold/siyah LED), adet, dimmer ihtiyacı ve tahmini teslim tarihini kısaca yazabilirsiniz..."
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-3 pt-1">
        <Button
          type="submit"
          disabled={isPending}
          size="lg"
          className="rounded-full font-bold h-12 px-7"
        >
          <Send className="w-4 h-4 mr-2" />
          {isPending ? "Gönderiliyor..." : "Ücretsiz Proje Teklifi İste"}
        </Button>

        <a
          href={`https://wa.me/905431543457?text=${whatsappBriefText}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-background hover:border-primary hover:text-primary px-6 h-12 text-sm font-bold text-foreground transition-colors"
        >
          <MessageCircle className="w-4 h-4 text-primary" />
          Çizim / Fotoğrafı WhatsApp&apos;tan Gönder
        </a>
      </div>
    </form>
  );
}
