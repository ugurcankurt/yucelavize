"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

const SEGMENT_LABELS: Record<string, string> = {
  admin: "Yönetim Paneli",
  orders: "Siparişler",
  "custom-orders": "Özel Siparişler",
  products: "Ürünler",
  categories: "Kategoriler",
  collections: "Koleksiyonlar",
  customers: "Müşteriler",
  reviews: "Yorumlar",
  slides: "Slider Yönetimi",
  banners: "Banner Yönetimi",
  campaigns: "Kampanyalar",
  coupons: "Kuponlar",
  brands: "Markalar",
  blog: "Blog Yönetimi",
  seo: "SEO Merkezi",
  settings: "Ayarlar",
  new: "Yeni Ekle",
};

export function AdminBreadcrumb() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length <= 1) {
    return (
      <Breadcrumb className="hidden sm:flex">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbPage className="font-semibold text-foreground">
              Genel Bakış
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    );
  }

  return (
    <Breadcrumb className="hidden sm:flex">
      <BreadcrumbList>
        {segments.map((seg, idx) => {
          const href = "/" + segments.slice(0, idx + 1).join("/");
          const isLast = idx === segments.length - 1;
          const label =
            SEGMENT_LABELS[seg] ||
            (seg.length > 16 ? `#${seg.slice(0, 8).toUpperCase()}` : seg);

          return (
            <Fragment key={href}>
              <BreadcrumbItem>
                {isLast ? (
                  <BreadcrumbPage className="font-semibold text-foreground">
                    {label}
                  </BreadcrumbPage>
                ) : (
                  <BreadcrumbLink
                    render={<Link href={href}>{label}</Link>}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  />
                )}
              </BreadcrumbItem>
              {!isLast && <BreadcrumbSeparator />}
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
