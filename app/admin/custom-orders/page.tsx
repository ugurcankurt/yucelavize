import { createClient } from "@/lib/supabase/server";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Link from "next/link";
import {
  FileSpreadsheet,
  Wallet,
  Clock,
  CheckCircle2,
  Mail,
  Search,
  Pencil,
  Download,
} from "lucide-react";
import { CustomOrderRecord } from "@/app/actions/custom-orders";

const STATUS_META: Record<string, { label: string; className: string }> = {
  draft: {
    label: "Taslak",
    className: "bg-muted text-muted-foreground border-border",
  },
  deposit_pending: {
    label: "Kapora Bekliyor",
    className: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
  },
  in_production: {
    label: "Üretimde",
    className: "bg-sky-500/15 text-sky-700 dark:text-sky-400 border-sky-500/30",
  },
  ready: {
    label: "Teslime Hazır",
    className: "bg-violet-500/15 text-violet-700 dark:text-violet-400 border-violet-500/30",
  },
  shipped: {
    label: "Kargoda",
    className: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 border-indigo-500/30",
  },
  delivered: {
    label: "Teslim Edildi",
    className: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
  },
  cancelled: {
    label: "İptal",
    className: "bg-destructive/15 text-destructive border-destructive/30",
  },
};

const SOURCE_LABELS: Record<string, string> = {
  whatsapp: "WhatsApp",
  email: "E-posta",
  showroom: "Showroom",
  phone: "Telefon",
};

export default async function AdminCustomOrdersPage({
  searchParams,
}: {
  searchParams?: Promise<{ query?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const query = resolvedSearchParams?.query?.trim() || "";
  const supabase = await createClient();

  let dbQuery = supabase
    .from("custom_orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (query) {
    dbQuery = dbQuery.or(
      `order_code.ilike.%${query}%,customer_first_name.ilike.%${query}%,customer_last_name.ilike.%${query}%,product_title.ilike.%${query}%,customer_phone.ilike.%${query}%`
    );
  }

  const { data, error } = await dbQuery;
  const orders = (data || []) as CustomOrderRecord[];

  const activeOrders = orders.filter((o) => o.status !== "cancelled");
  const totalDeposit = activeOrders.reduce(
    (sum, o) => sum + Number(o.deposit_amount || 0),
    0
  );
  const totalRemaining = activeOrders.reduce(
    (sum, o) => sum + Math.max(0, Number(o.total_amount || 0) - Number(o.deposit_amount || 0)),
    0
  );
  const inProductionCount = activeOrders.filter(
    (o) => o.status === "in_production" || o.status === "deposit_pending"
  ).length;
  const googleAdsReadyCount = activeOrders.filter(
    (o) =>
      Boolean(o.gclid) &&
      o.status !== "draft" &&
      (o.status !== "deposit_pending" || Number(o.deposit_amount || 0) > 0)
  ).length;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Özel Sipariş Formları"
        description="WhatsApp, e-posta veya showroom üzerinden alınan özel tasarım siparişleri, kapora ve termin takibi."
        count={orders.length}
        action={{ href: "/admin/custom-orders/new", label: "Yeni Sipariş Formu" }}
      >
        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          <a
            href="/api/admin/export?type=google-ads-offline"
            className="inline-flex items-center gap-2 h-10 px-3.5 rounded-xl border border-border bg-background hover:bg-muted text-xs font-semibold text-foreground transition-colors shrink-0"
            title="GCLID eşleşen onaylı özel siparişleri Google Ads çevrimdışı dönüşüm CSV formatında indir"
          >
            <Download className="w-3.5 h-3.5 text-primary" />
            <span>Google Ads CSV</span>
            {googleAdsReadyCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-md bg-primary/10 text-primary text-[10px] font-bold">
                {googleAdsReadyCount}
              </span>
            )}
          </a>
          <form className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              name="query"
              defaultValue={query}
              placeholder="Form kodu, müşteri, ürün..."
              className="w-full h-10 pl-9 pr-4 bg-background border border-border rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
            />
          </form>
        </div>
      </AdminPageHeader>

      {/* Summary KPI Row */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="rounded-2xl border-border/60 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Alınan Toplam Kapora
            </CardTitle>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums text-foreground">
              ₺{totalDeposit.toLocaleString("tr-TR")}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              İptal edilmeyen siparişler
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/60 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Bekleyen Kalan Ödeme
            </CardTitle>
            <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
              <Wallet className="w-4 h-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums text-primary">
              ₺{totalRemaining.toLocaleString("tr-TR")}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Tahsil edilecek bakiye toplamı
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/60 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Aktif Üretim / Süreç
            </CardTitle>
            <div className="w-8 h-8 rounded-xl bg-sky-500/10 flex items-center justify-center">
              <Clock className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums text-foreground">
              {inProductionCount}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Üretimde veya kapora bekleyen
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Orders Table */}
      <Card className="overflow-hidden rounded-2xl border-border/60 shadow-sm">
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/40">
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-5">Form Kodu</TableHead>
                <TableHead>Müşteri</TableHead>
                <TableHead>Özel Tasarım Ürün</TableHead>
                <TableHead>Termin</TableHead>
                <TableHead>Toplam / Kapora / Kalan</TableHead>
                <TableHead>Durum</TableHead>
                <TableHead className="text-right pr-5">İşlem</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {error && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12 text-destructive font-medium">
                    {error.code === "42P01"
                      ? "custom_orders tablosu henüz Supabase'de oluşturulmamış. Migration dosyasını Supabase SQL Editor'da çalıştırın."
                      : "Veriler yüklenirken hata oluştu."}
                  </TableCell>
                </TableRow>
              )}

              {!error && orders.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-16 text-muted-foreground">
                    <div className="flex flex-col items-center justify-center">
                      <FileSpreadsheet className="w-11 h-11 text-muted-foreground/60 mb-3" />
                      <p className="text-base font-semibold text-foreground">
                        Henüz özel sipariş formu oluşturulmamış
                      </p>
                      <p className="text-sm mt-1">
                        Sağ üstteki &quot;Yeni Sipariş Formu&quot; butonundan ilk kaydınızı oluşturabilirsiniz.
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              )}

              {orders.map((order) => {
                const statusMeta = STATUS_META[order.status] || {
                  label: order.status,
                  className: "",
                };
                const total = Number(order.total_amount || 0);
                const requiredDeposit = Number(order.required_deposit_amount || 0);
                const deposit = Number(order.deposit_amount || 0);
                const pendingDeposit = Math.max(0, requiredDeposit - deposit);
                const remaining = Math.max(0, total - deposit);

                return (
                  <TableRow key={order.id} className="hover:bg-muted/40 transition-colors">
                    <TableCell className="pl-5">
                      <Link
                        href={`/admin/custom-orders/${order.id}`}
                        className="font-mono text-xs font-bold text-primary hover:underline block"
                      >
                        {order.order_code}
                      </Link>
                      <span className="text-[11px] text-muted-foreground block">
                        {SOURCE_LABELS[order.source] || order.source}
                      </span>
                      {(order.gclid || order.ad_ref_code) && (
                        <span className="inline-flex items-center gap-1 mt-1 px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 text-[10px] font-semibold">
                          Ads{order.ad_ref_code ? `: ${order.ad_ref_code}` : " ✓"}
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      <p className="font-semibold text-sm text-foreground">
                        {order.customer_first_name} {order.customer_last_name}
                      </p>
                      <p className="text-xs text-muted-foreground">{order.customer_phone}</p>
                    </TableCell>
                    <TableCell className="max-w-[260px]">
                      <Link
                        href={`/admin/custom-orders/${order.id}`}
                        className="font-medium text-sm text-foreground hover:text-primary line-clamp-1"
                      >
                        {order.product_title}
                      </Link>
                      <div className="flex items-center gap-1.5 mt-0.5 text-xs text-muted-foreground">
                        {Array.isArray(order.items) && order.items.length > 1 && (
                          <span className="font-semibold text-primary">
                            {order.items.length} kalem
                          </span>
                        )}
                        {order.dimensions && (
                          <span className="truncate">{order.dimensions}</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs font-semibold text-foreground block">
                        {order.lead_time}
                      </span>
                      {order.email_sent_at && (
                        <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 mt-0.5">
                          <Mail className="w-3 h-3" /> Mail gönderildi
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="tabular-nums">
                      <div className="text-xs space-y-0.5">
                        <div className="font-bold text-foreground">
                          ₺{total.toLocaleString("tr-TR")}
                        </div>
                        <div className="text-emerald-600 dark:text-emerald-400">
                          Alınan Kapora: ₺{deposit.toLocaleString("tr-TR")}
                        </div>
                        {pendingDeposit > 0 && (
                          <div className="font-semibold text-amber-600 dark:text-amber-400">
                            Bekleyen Kapora: ₺{pendingDeposit.toLocaleString("tr-TR")}
                          </div>
                        )}
                        <div className="font-bold text-primary">
                          Kalan: ₺{remaining.toLocaleString("tr-TR")}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`text-[11px] font-semibold ${statusMeta.className}`}>
                        {statusMeta.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right pr-5">
                      <Link
                        href={`/admin/custom-orders/${order.id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-background text-xs font-semibold text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Düzenle / PDF
                      </Link>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
