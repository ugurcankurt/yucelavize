import { Metadata } from "next";
import { PageHero } from "@/components/storefront/page-hero";
import { OrderTrackingClient } from "@/components/storefront/order-tracking-client";

export const metadata: Metadata = {
  title: "Sipariş Takibi | Yücel Avize",
  description:
    "Yücel Avize sipariş numaranız ve e-posta adresiniz ile sipariş ve kargo durumunuzu anında sorgulayın.",
  alternates: {
    canonical: "https://www.yucelavize.com/siparis-takip",
  },
};

export default function OrderTrackingPage() {
  return (
    <div className="w-full bg-background min-h-screen pb-20 font-sans">
      <PageHero
        title="Sipariş Takibi"
        breadcrumbs={[
          { label: "Ana Sayfa", href: "/" },
          { label: "Sipariş Takibi" },
        ]}
      />
      <div className="container mx-auto px-4 mt-8 md:mt-12">
        <OrderTrackingClient />
      </div>
    </div>
  );
}
