import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { createClient } from "@/lib/supabase/server";
import { OrderStatusSelect } from "@/components/admin/order-status-select";
import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, FileText, Download, ShoppingCart } from "lucide-react";

export default async function AdminOrders() {
  const supabase = await createClient();
  const { data: orders, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Siparişler"
        description="Gelen Havale/EFT siparişlerini onaylayın, kargo ve durum bilgilerini güncelleyin."
        count={orders?.length || 0}
      >
        <Button
          variant="outline"
          size="sm"
          nativeButton={false}
          className="h-10 rounded-xl font-semibold"
          render={<a href="/api/admin/export?type=orders" download />}
        >
          <Download className="w-4 h-4 mr-1.5" /> CSV İndir
        </Button>
      </AdminPageHeader>

      <Card className="overflow-hidden rounded-2xl border-border/60 shadow-sm">
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/40">
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-5">Sipariş Kodu</TableHead>
                <TableHead>Müşteri</TableHead>
                <TableHead>Tarih</TableHead>
                <TableHead>Tutar</TableHead>
                <TableHead>Kupon / İndirim</TableHead>
                <TableHead>Durum</TableHead>
                <TableHead className="text-right pr-5">İşlem</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {error && (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="text-center text-destructive py-12 font-medium"
                  >
                    Veriler yüklenirken hata oluştu.
                  </TableCell>
                </TableRow>
              )}
              {!error && (!orders || orders.length === 0) && (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="text-center py-16 text-muted-foreground"
                  >
                    <div className="flex flex-col items-center justify-center">
                      <ShoppingCart className="w-11 h-11 text-muted-foreground/60 mb-3" />
                      <p className="text-base font-semibold text-foreground">
                        Henüz sipariş bulunmuyor
                      </p>
                      <p className="text-sm mt-1">
                        Yeni siparişler geldiğinde burada listelenecektir.
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
              {orders?.map((order) => (
                <TableRow
                  key={order.id}
                  className="hover:bg-muted/40 transition-colors"
                >
                  <TableCell className="pl-5 font-mono text-xs font-bold">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="text-primary hover:underline"
                    >
                      #{order.id.split("-")[0].toUpperCase()}
                    </Link>
                  </TableCell>
                  <TableCell className="font-semibold text-foreground">
                    {order.customer_name}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(order.created_at).toLocaleDateString("tr-TR", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </TableCell>
                  <TableCell className="font-bold tabular-nums text-foreground">
                    ₺{Number(order.total_amount || 0).toLocaleString("tr-TR")}
                  </TableCell>
                  <TableCell>
                    {order.coupon_code ? (
                      <div className="flex flex-col items-start gap-1">
                        <Badge
                          variant="outline"
                          className="uppercase font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
                        >
                          {order.coupon_code}
                        </Badge>
                        <span className="text-[11px] text-muted-foreground tabular-nums">
                          -₺{Number(order.discount_total || 0).toLocaleString("tr-TR")}
                        </span>
                      </div>
                    ) : (
                      <span className="text-muted-foreground text-xs">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <OrderStatusSelect
                      orderId={order.id}
                      currentStatus={order.status as any}
                    />
                  </TableCell>
                  <TableCell className="text-right pr-5">
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-lg"
                          />
                        }
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="rounded-xl">
                        <DropdownMenuItem
                          render={
                            <Link
                              href={`/admin/orders/${order.id}`}
                              className="cursor-pointer flex items-center"
                            />
                          }
                        >
                          <FileText className="w-4 h-4 mr-2" /> Detayı Görüntüle
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
