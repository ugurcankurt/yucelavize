"use client";

import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Settings,
  FileText,
  MessageSquare,
  SearchCheck,
  FolderTree,
  Layers,
  Award,
  Percent,
  Ticket,
  GalleryHorizontalEnd,
  LayoutTemplate,
  ExternalLink,
  FileSpreadsheet,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

const navGroups = [
  {
    label: "Genel",
    items: [
      { title: "Genel Bakış", url: "/admin", icon: LayoutDashboard, exact: true },
      { title: "Siparişler", url: "/admin/orders", icon: ShoppingCart },
      { title: "Özel Siparişler", url: "/admin/custom-orders", icon: FileSpreadsheet },
      { title: "Müşteriler", url: "/admin/customers", icon: Users },
      { title: "Yorumlar", url: "/admin/reviews", icon: MessageSquare },
    ],
  },
  {
    label: "Katalog",
    items: [
      { title: "Ürünler", url: "/admin/products", icon: Package },
      { title: "Kategoriler", url: "/admin/categories", icon: FolderTree },
      { title: "Koleksiyonlar", url: "/admin/collections", icon: Layers },
      { title: "Markalar", url: "/admin/brands", icon: Award },
    ],
  },
  {
    label: "Pazarlama & İçerik",
    items: [
      { title: "Kampanyalar", url: "/admin/campaigns", icon: Percent },
      { title: "Kuponlar", url: "/admin/coupons", icon: Ticket },
      { title: "Blog Yönetimi", url: "/admin/blog", icon: FileText },
      { title: "SEO Merkezi", url: "/admin/seo", icon: SearchCheck },
    ],
  },
  {
    label: "Vitrin & Sistem",
    items: [
      { title: "Slider Yönetimi", url: "/admin/slides", icon: GalleryHorizontalEnd },
      { title: "Banner Yönetimi", url: "/admin/banners", icon: LayoutTemplate },
      { title: "Ayarlar", url: "/admin/settings", icon: Settings },
    ],
  },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar className="border-r border-border/60">
      <SidebarHeader className="border-b border-border/60 px-4 py-3.5">
        <Link href="/admin" className="flex items-center gap-3 group">
          <div className="relative w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center overflow-hidden shrink-0">
            <Image
              src="/yucel_avize_logo.webp"
              alt="Yücel Avize"
              width={28}
              height={28}
              className="object-contain"
            />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-bold tracking-tight text-foreground truncate">
              Yücel Avize
            </span>
            <span className="text-[11px] font-medium text-muted-foreground">
              Yönetim Paneli
            </span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-2 py-2">
        {navGroups.map((group) => (
          <SidebarGroup key={group.label} className="py-1.5">
            <SidebarGroupLabel className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/80 px-2 mb-1">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const active = item.exact
                    ? pathname === item.url
                    : pathname === item.url || pathname.startsWith(`${item.url}/`);

                  return (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton
                        render={<Link href={item.url} />}
                        isActive={active}
                        className="rounded-lg font-medium transition-colors"
                      >
                        <item.icon className="w-4 h-4 shrink-0" />
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t border-border/60 p-3">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between w-full px-3 py-2 rounded-xl text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors"
        >
          <span>Canlı Mağazayı Gör</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </SidebarFooter>
    </Sidebar>
  );
}
