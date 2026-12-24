import { Metadata } from "next";
import { PageHero } from "@/components/storefront/page-hero";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { MessageCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Sıkça Sorulan Sorular (SSS) | Yücel Avize",
  description:
    "Yücel Avize sipariş, Havale/EFT ödeme, kargo, montaj ve iade süreçleri hakkında sıkça sorulan sorular.",
  alternates: {
    canonical: "https://www.yucelavize.com/faq",
  },
};

const faqs = [
  {
    question: "Nasıl ödeme yapabilirim?",
    answer:
      "Şu an tüm siparişlerinizde Banka Havalesi / EFT ile ödeme kabul etmekteyiz. Siparişinizi tamamladığınızda banka hesap bilgilerimiz (IBAN) hem ekranda gösterilir hem de e-posta adresinize iletilir. Havale açıklamasına sipariş numaranızı yazmanız yeterlidir.",
  },
  {
    question: "Kargo ücretsiz mi ve siparişim kaç günde teslim edilir?",
    answer:
      "Türkiye'nin her yerine kargomuz ücretsizdir. Ödemeniz onaylandıktan sonra siparişiniz özenle paketlenir ve genellikle 1-4 iş günü içerisinde kargoya teslim edilir.",
  },
  {
    question: "Ürünlere ampul dahil mi?",
    answer:
      "Dahili LED aydınlatmalı modellerimizde ışık kaynağı ürüne entegredir. E27 veya E14 duylu modellerimizde ampul dahil değildir; dilediğiniz renk sıcaklığında (gün ışığı, beyaz veya sarı) LED ampul kullanabilirsiniz.",
  },
  {
    question: "Avizelerin boyu ayarlanabilir mi?",
    answer:
      "Sarkıt ve zincirli modellerimizin büyük çoğunluğunda kablo veya zincir boyu tavan yüksekliğinize göre montaj sırasında kolayca kısaltılabilir. Özel ölçü talepleriniz için sipariş öncesinde WhatsApp hattımızdan bilgi alabilirsiniz.",
  },
  {
    question: "İade ve değişim koşulları nelerdir?",
    answer:
      "Ürünü teslim aldığınız tarihten itibaren 14 gün içerisinde, montajı yapılmamış ve orijinal ambalajı bozulmamış olması koşuluyla iade veya değişim talebinde bulunabilirsiniz. Detaylı bilgi için İade ve Değişim Politikamızı inceleyebilirsiniz.",
  },
  {
    question: "Mağazalarınızı ziyaret edebilir miyim?",
    answer:
      "Evet, İstanbul Sefaköy ve İstoç'ta bulunan showroom mağazalarımızı ziyaret ederek ürünlerimizi yakından inceleyebilir ve uzman ekibimizden destek alabilirsiniz.",
  },
];

export default function FaqPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <div className="w-full bg-background min-h-screen pb-20 font-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <PageHero
        title="Sıkça Sorulan Sorular"
        breadcrumbs={[
          { label: "Ana Sayfa", href: "/" },
          { label: "Sıkça Sorulan Sorular" },
        ]}
      />

      <div className="container mx-auto px-4 mt-8 md:mt-12 max-w-3xl">
        <div className="bg-card border border-border rounded-3xl p-6 sm:p-10 shadow-sm">
          <Accordion className="w-full space-y-2">
            {faqs.map((faq, idx) => (
              <AccordionItem
                key={idx}
                value={`faq-${idx}`}
                className="border-b border-border/60 last:border-b-0"
              >
                <AccordionTrigger className="text-left font-bold text-base sm:text-lg text-foreground py-5 hover:no-underline hover:text-primary transition-colors">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-sm sm:text-base leading-relaxed pb-5">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        <div className="mt-10 bg-muted/40 border border-border rounded-3xl p-8 text-center">
          <h2 className="text-xl font-bold text-foreground mb-2">
            Aradığınız cevabı bulamadınız mı?
          </h2>
          <p className="text-sm text-muted-foreground mb-6">
            Aydınlatma uzmanlarımız size yardımcı olmaktan mutluluk duyar.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button
              nativeButton={false}
              className="rounded-full px-8 h-12 font-bold"
              render={<Link href="/contact" />}
            >
              İletişim Formu
            </Button>
            <Button
              nativeButton={false}
              variant="outline"
              className="rounded-full px-8 h-12 font-bold"
              render={
                <a
                  href="https://wa.me/905431543457"
                  target="_blank"
                  rel="noopener noreferrer"
                />
              }
            >
              <MessageCircle className="w-4 h-4 mr-2" /> WhatsApp Destek
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
