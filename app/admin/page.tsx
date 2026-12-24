import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Package, ShoppingCart, Users, DollarSign, AlertTriangle, ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

export default async function AdminDashboard() {
  const supabase = await createClient();

  // Fetch counts, recent orders & low stock products from Supabase
  const [
    { count: productsCount },
    { count: ordersCount },
    { count: customersCount },
    { data: orders },
    { data: recentOrders },
    { data: lowStockProducts },
  ] = await Promise.all([
    supabase.from("products").select("*", { count: "exact", head: true }),
    supabase.from("orders").select("*", { count: "exact", head: true }),
    supabase.from("profiles").select("*", { count: "exact", head: true }),
    supabase.from("orders").select("total_amount, status"),
    supabase
      .from("orders")
      .select("id, customer_name, total_amount, status, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("products")
      .select("id, name, sku, stock")
      .lte("stock", 5)
      .order("stock", { ascending: true })
      .limit(8),
  ]);

  // Exclude cancelled orders from revenue; separate confirmed/paid vs pending
  const activeOrders = (orders || []).filter((o) => o.status !== "cancelled");
  const totalRevenue = activeOrders
    .filter((o) => o.status !== "pending")
    .reduce((sum, order) => sum + (order.total_amount || 0), 0);
  const pendingRevenue = activeOrders
    .filter((o) => o.status === "pending")
    .reduce((sum, order) => sum + (order.total_amount || 0), 0);

  const statusLabels: Record<string, string> = {
    pending: "Ödeme Bekliyor",
    confirmed: "Onaylandı",
    shipped: "Kargoda",
    delivered: "Teslim Edildi",
    cancelled: "İptal",
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Özet</h2>
        <p className="text-muted-foreground mt-2">
          Mağazanızın genel durumunu buradan takip edebilirsiniz.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover:shadow-md transition-all duration-200 border-border/60 bg-white/50 dark:bg-black/50 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Ciro</CardTitle>
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <DollarSign className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mt-2">₺{totalRevenue.toLocaleString("tr-TR")}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Onaylı siparişler (Bekleyen: ₺{pendingRevenue.toLocaleString("tr-TR")})
            </p>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-all duration-200 border-border/60 bg-white/50 dark:bg-black/50 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Siparişler
            </CardTitle>
            <div className="w-8 h-8 rounded-full bg-success/10 flex items-center justify-center">
              <ShoppingCart className="h-4 w-4 text-success" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mt-2">{ordersCount || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Tüm zamanlar</p>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-all duration-200 border-border/60 bg-white/50 dark:bg-black/50 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Ürün</CardTitle>
            <div className="w-8 h-8 rounded-full bg-info/10 flex items-center justify-center">
              <Package className="h-4 w-4 text-info" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mt-2">{productsCount || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Sistemdeki aktif ürünler</p>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-all duration-200 border-border/60 bg-white/50 dark:bg-black/50 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Kayıtlı Müşteri
            </CardTitle>
            <div className="w-8 h-8 rounded-full bg-warning/10 flex items-center justify-center">
              <Users className="h-4 w-4 text-warning" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mt-2">{customersCount || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Kayıtlı profiller</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders & Low Stock Alerts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border/60">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-lg font-bold">Son Siparişler</CardTitle>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
            >
              Tümünü Gör <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {!recentOrders || recentOrders.length === 0 ? (
              <p className="text-sm text-muted-foreground py-6 text-center">
                Henüz sipariş bulunmuyor.
              </p>
            ) : (
              <div className="divide-y divide-border/60">
                {recentOrders.map((order) => (
                  <Link
                    key={order.id}
                    href={`/admin/orders/${order.id}`}
                    className="flex items-center justify-between py-3 hover:bg-muted/40 px-2 -mx-2 rounded-lg transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-foreground truncate">
                        #{order.id.split("-")[0].toUpperCase()} — {order.customer_name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(order.created_at).toLocaleDateString("tr-TR")}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <Badge variant="secondary" className="text-[11px]">
                        {statusLabels[order.status] || order.status}
                      </Badge>
                      <span className="text-sm font-bold text-foreground">
                        ₺{Number(order.total_amount || 0).toLocaleString("tr-TR")}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-warning" /> Düşük Stok Uyarıları
            </CardTitle>
            <Link
              href="/admin/products"
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
            >
              Ürünlere Git <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {!lowStockProducts || lowStockProducts.length === 0 ? (
              <p className="text-sm text-muted-foreground py-6 text-center">
                Stoğu kritik seviyede (5 ve altı) ürün bulunmuyor.
              </p>
            ) : (
              <div className="divide-y divide-border/60">
                {lowStockProducts.map((product) => (
                  <Link
                    key={product.id}
                    href={`/admin/products/${product.id}`}
                    className="flex items-center justify-between py-3 hover:bg-muted/40 px-2 -mx-2 rounded-lg transition-colors"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="text-sm font-semibold text-foreground truncate">
                        {product.name}
                      </p>
                      {product.sku && (
                        <p className="text-xs text-muted-foreground">SKU: {product.sku}</p>
                      )}
                    </div>
                    <Badge
                      variant={product.stock === 0 ? "destructive" : "secondary"}
                      className={
                        product.stock === 0
                          ? "shrink-0 font-bold"
                          : "shrink-0 font-bold bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30"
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
