import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Package,
  ShoppingCart,
  Users,
  Wallet,
  AlertTriangle,
  ArrowRight,
  Clock,
  MessageSquare,
  Plus,
  SearchCheck,
  CheckCircle2,
  FileSpreadsheet,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

const STATUS_META: Record<string, { label: string; className: string }> = {
  pending: {
    label: "Ödeme Bekliyor",
    className:
      "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
  },
  confirmed: {
    label: "Onaylandı",
    className:
      "bg-sky-500/15 text-sky-700 dark:text-sky-400 border-sky-500/30",
  },
  shipped: {
    label: "Kargoda",
    className:
      "bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 border-indigo-500/30",
  },
  delivered: {
    label: "Teslim Edildi",
    className:
      "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
  },
  cancelled: {
    label: "İptal",
    className:
      "bg-destructive/15 text-destructive border-destructive/30",
  },
};

export default async function AdminDashboard() {
  const supabase = await createClient();

  const [
    { count: productsCount },
    { count: ordersCount },
    { count: customersCount },
    { count: pendingReviewsCount },
    { data: orders },
    { data: customOrders },
    { data: recentOrders },
    { data: lowStockProducts },
  ] = await Promise.all([
    supabase.from("products").select("*", { count: "exact", head: true }),
    supabase.from("orders").select("*", { count: "exact", head: true }),
    supabase.from("profiles").select("*", { count: "exact", head: true }),
    supabase
      .from("reviews")
      .select("*", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase.from("orders").select("total_amount, status"),
    supabase
      .from("custom_orders")
      .select("total_amount, deposit_amount, required_deposit_amount, status"),
    supabase
      .from("orders")
      .select("id, customer_name, total_amount, status, created_at")
      .order("created_at", { ascending: false })
      .limit(6),
    supabase
      .from("products")
      .select("id, name, sku, stock")
      .lte("stock", 5)
      .order("stock", { ascending: true })
      .limit(8),
  ]);

  const activeOrders = (orders || []).filter((o) => o.status !== "cancelled");
  const pendingOrders = activeOrders.filter((o) => o.status === "pending");
  const webConfirmedRevenue = activeOrders
    .filter((o) => o.status !== "pending")
    .reduce((sum, order) => sum + Number(order.total_amount || 0), 0);
  const webPendingRevenue = pendingOrders.reduce(
    (sum, order) => sum + Number(order.total_amount || 0),
    0
  );

  const safeCustomOrders = customOrders || [];
  const activeCustomOrders = safeCustomOrders.filter((o) => o.status !== "cancelled");
  const customCollectedRevenue = activeCustomOrders.reduce((sum, o) => {
    const collected =
      o.status === "delivered"
        ? Number(o.total_amount || 0)
        : Number(o.deposit_amount || 0);
    return sum + collected;
  }, 0);
  const customRemainingRevenue = activeCustomOrders.reduce((sum, o) => {
    if (o.status === "delivered") return sum;
    return (
      sum +
      Math.max(0, Number(o.total_amount || 0) - Number(o.deposit_amount || 0))
    );
  }, 0);
  const depositPendingCustomOrders = activeCustomOrders.filter(
    (o) =>
      o.status === "deposit_pending" ||
      Number(o.required_deposit_amount || 0) > Number(o.deposit_amount || 0)
  );

  const totalRevenue = webConfirmedRevenue + customCollectedRevenue;
  const pendingRevenue = webPendingRevenue + customRemainingRevenue;
  const combinedOrdersCount = (ordersCount || 0) + safeCustomOrders.length;

  const hasAlerts =
    pendingOrders.length > 0 ||
    depositPendingCustomOrders.length > 0 ||
    Boolean(pendingReviewsCount && pendingReviewsCount > 0);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Genel Bakış
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Yücel Avize sipariş, stok ve mağaza performans özeti.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            className="rounded-xl h-10 px-4 font-semibold"
            render={<Link href="/admin/custom-orders/new" />}
          >
            <FileSpreadsheet className="w-4 h-4 mr-1.5" /> Özel Sipariş
          </Button>
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            className="rounded-xl h-10 px-4 font-semibold"
            render={<Link href="/admin/seo" />}
          >
            <SearchCheck className="w-4 h-4 mr-1.5" /> SEO Merkezi
          </Button>
          <Button
            size="sm"
            nativeButton={false}
            className="rounded-xl h-10 px-4 font-semibold shadow-sm"
            render={<Link href="/admin/products/new" />}
          >
            <Plus className="w-4 h-4 mr-1.5" /> Yeni Ürün Ekle
          </Button>
        </div>
      </div>

      {/* Actionable Pending Alerts */}
      {hasAlerts && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {pendingOrders.length > 0 && (
            <Link
              href="/admin/orders"
              className="flex items-center justify-between gap-3 p-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/15 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-amber-500/20 flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-foreground">
                    {pendingOrders.length} web siparişi ödeme bekliyor
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    Bekleyen: ₺{webPendingRevenue.toLocaleString("tr-TR")}
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
            </Link>
          )}

          {depositPendingCustomOrders.length > 0 && (
            <Link
              href="/admin/custom-orders"
              className="flex items-center justify-between gap-3 p-4 rounded-2xl border border-sky-500/30 bg-sky-500/10 hover:bg-sky-500/15 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-sky-500/20 flex items-center justify-center shrink-0">
                  <FileSpreadsheet className="w-4 h-4 text-sky-700 dark:text-sky-400" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-foreground">
                    {depositPendingCustomOrders.length} özel siparişte kapora bekliyor
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    Özel sipariş formlarını inceleyin
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-sky-700 dark:text-sky-400 shrink-0" />
            </Link>
          )}

          {pendingReviewsCount && pendingReviewsCount > 0 ? (
            <Link
              href="/admin/reviews"
              className="flex items-center justify-between gap-3 p-4 rounded-2xl border border-primary/30 bg-primary/5 hover:bg-primary/10 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-primary/15 flex items-center justify-center shrink-0">
                  <MessageSquare className="w-4 h-4 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-foreground">
                    {pendingReviewsCount} müşteri yorumu onay bekliyor
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    İncelemek ve yayınlamak için tıklayın
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-primary shrink-0" />
            </Link>
          ) : null}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/admin/orders" className="group block">
          <Card className="h-full rounded-2xl border-border/60 bg-card shadow-sm group-hover:border-primary/40 group-hover:shadow-md transition-all">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Onaylı Ciro
              </CardTitle>
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
                <Wallet className="h-4 w-4 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-foreground">
                ₺{totalRevenue.toLocaleString("tr-TR")}
              </div>
              <p className="text-xs text-muted-foreground mt-1.5">
                Bekleyen: ₺{pendingRevenue.toLocaleString("tr-TR")}
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/admin/orders" className="group block">
          <Card className="h-full rounded-2xl border-border/60 bg-card shadow-sm group-hover:border-emerald-500/40 group-hover:shadow-md transition-all">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Toplam Sipariş
              </CardTitle>
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                <ShoppingCart className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-foreground">
                {combinedOrdersCount}
              </div>
              <p className="text-xs text-muted-foreground mt-1.5">
                {ordersCount || 0} web · {safeCustomOrders.length} özel sipariş
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/admin/products" className="group block">
          <Card className="h-full rounded-2xl border-border/60 bg-card shadow-sm group-hover:border-sky-500/40 group-hover:shadow-md transition-all">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Aktif Ürünler
              </CardTitle>
              <div className="w-9 h-9 rounded-xl bg-sky-500/10 flex items-center justify-center">
                <Package className="h-4 w-4 text-sky-600 dark:text-sky-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-foreground">
                {productsCount || 0}
              </div>
              <p className="text-xs text-muted-foreground mt-1.5">
                {lowStockProducts?.length || 0} kritik stokta
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/admin/customers" className="group block">
          <Card className="h-full rounded-2xl border-border/60 bg-card shadow-sm group-hover:border-amber-500/40 group-hover:shadow-md transition-all">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Kayıtlı Müşteri
              </CardTitle>
              <div className="w-9 h-9 rounded-xl bg-amber-500/10 flex items-center justify-center">
                <Users className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-foreground">
                {customersCount || 0}
              </div>
              <p className="text-xs text-muted-foreground mt-1.5">
                Kayıtlı kullanıcı profilleri
              </p>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Recent Orders & Low Stock Alerts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="rounded-2xl border-border/60 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-border/50">
            <CardTitle className="text-base font-bold">Son Siparişler</CardTitle>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
            >
              Tümünü Gör <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="pt-2">
            {!recentOrders || recentOrders.length === 0 ? (
              <div className="py-10 text-center text-sm text-muted-foreground">
                Henüz sipariş bulunmuyor.
              </div>
            ) : (
              <div className="divide-y divide-border/50">
                {recentOrders.map((order) => {
                  const meta = STATUS_META[order.status] || {
                    label: order.status,
                    className: "",
                  };
                  return (
                    <Link
                      key={order.id}
                      href={`/admin/orders/${order.id}`}
                      className="flex items-center justify-between gap-3 py-3 hover:bg-muted/50 px-2.5 -mx-2.5 rounded-xl transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-primary">
                            #{order.id.split("-")[0].toUpperCase()}
                          </span>
                          <p className="text-sm font-semibold text-foreground truncate">
                            {order.customer_name}
                          </p>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {new Date(order.created_at).toLocaleDateString("tr-TR", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <Badge
                          variant="outline"
                          className={`text-[11px] font-semibold ${meta.className}`}
                        >
                          {meta.label}
                        </Badge>
                        <span className="text-sm font-bold tabular-nums text-foreground min-w-[72px] text-right">
                          ₺{Number(order.total_amount || 0).toLocaleString("tr-TR")}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/60 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-border/50">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" /> Düşük Stok Uyarıları
            </CardTitle>
            <Link
              href="/admin/products"
              className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
            >
              Ürünlere Git <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="pt-2">
            {!lowStockProducts || lowStockProducts.length === 0 ? (
              <div className="py-10 flex flex-col items-center justify-center text-center gap-2 text-muted-foreground">
                <CheckCircle2 className="w-8 h-8 text-emerald-500/70" />
                <p className="text-sm font-medium text-foreground">Stoklar sağlıklı</p>
                <p className="text-xs">Kritik seviyede (5 ve altı) ürün bulunmuyor.</p>
              </div>
            ) : (
              <div className="divide-y divide-border/50">
                {lowStockProducts.map((product) => (
                  <Link
                    key={product.id}
                    href={`/admin/products/${product.id}`}
                    className="flex items-center justify-between gap-3 py-3 hover:bg-muted/50 px-2.5 -mx-2.5 rounded-xl transition-colors"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="text-sm font-semibold text-foreground truncate">
                        {product.name}
                      </p>
                      {product.sku && (
                        <p className="text-xs font-mono text-muted-foreground mt-0.5">
                          SKU: {product.sku}
                        </p>
                      )}
                    </div>
                    <Badge
                      variant={product.stock === 0 ? "destructive" : "outline"}
                      className={
                        product.stock === 0
                          ? "shrink-0 font-semibold"
                          : "shrink-0 font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30"
                      }
                    >
                      {product.stock === 0 ? "Tükendi" : `Son ${product.stock}`}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
