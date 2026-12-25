import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, ShoppingBag, FileSpreadsheet, Users } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

interface CustomerRow {
  name: string;
  email: string;
  phone: string;
  lastOrder: string;
  webOrders: number;
  customOrders: number;
  totalSpent: number;
}

function makeCustomerKey(email?: string | null, phone?: string | null) {
  const cleanEmail = (email || "").trim().toLowerCase();
  if (cleanEmail) return `email:${cleanEmail}`;
  const cleanPhone = (phone || "").replace(/\D/g, "").slice(-10);
  if (cleanPhone) return `phone:${cleanPhone}`;
  return `unknown:${Math.random()}`;
}

export default async function AdminCustomers() {
  const supabase = await createClient();

  const [
    { data: orders, error: ordersError },
    { data: customOrders },
  ] = await Promise.all([
    supabase
      .from("orders")
      .select(
        "customer_name, customer_email, customer_phone, total_amount, status, created_at"
      )
      .order("created_at", { ascending: false }),
    supabase
      .from("custom_orders")
      .select(
        "customer_first_name, customer_last_name, customer_email, customer_phone, total_amount, status, created_at"
      )
      .order("created_at", { ascending: false }),
  ]);

  const customersMap = new Map<string, CustomerRow>();

  for (const order of orders || []) {
    const key = makeCustomerKey(order.customer_email, order.customer_phone);
    const amount = order.status === "cancelled" ? 0 : Number(order.total_amount || 0);
    const existing = customersMap.get(key);
    if (!existing) {
      customersMap.set(key, {
        name: order.customer_name || "Müşteri",
        email: order.customer_email || "-",
        phone: order.customer_phone || "-",
        lastOrder: order.created_at,
        webOrders: 1,
        customOrders: 0,
        totalSpent: amount,
      });
    } else {
      existing.webOrders += 1;
      existing.totalSpent += amount;
      if (new Date(order.created_at) > new Date(existing.lastOrder)) {
        existing.lastOrder = order.created_at;
      }
    }
  }

  for (const co of customOrders || []) {
    const key = makeCustomerKey(co.customer_email, co.customer_phone);
    const fullName = `${co.customer_first_name || ""} ${co.customer_last_name || ""}`.trim();
    const amount = co.status === "cancelled" ? 0 : Number(co.total_amount || 0);
    const existing = customersMap.get(key);
    if (!existing) {
      customersMap.set(key, {
        name: fullName || "Özel Sipariş Müşterisi",
        email: co.customer_email || "-",
        phone: co.customer_phone || "-",
        lastOrder: co.created_at,
        webOrders: 0,
        customOrders: 1,
        totalSpent: amount,
      });
    } else {
      existing.customOrders += 1;
      existing.totalSpent += amount;
      if (new Date(co.created_at) > new Date(existing.lastOrder)) {
        existing.lastOrder = co.created_at;
      }
    }
  }

  const uniqueCustomers = Array.from(customersMap.values()).sort(
    (a, b) => new Date(b.lastOrder).getTime() - new Date(a.lastOrder).getTime()
  );

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Müşteriler"
        description="Web sitesi ve özel tasarım siparişi veren tüm müşterilerin birleşik listesi."
        count={uniqueCustomers.length}
      />

      <Card className="overflow-hidden rounded-2xl border-border/60 shadow-sm">
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/40">
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-5">Müşteri Adı</TableHead>
                <TableHead>İletişim</TableHead>
                <TableHead>Kaynak</TableHead>
                <TableHead>Sipariş</TableHead>
                <TableHead>Toplam Tutar</TableHead>
                <TableHead>Son Sipariş</TableHead>
                <TableHead className="text-right pr-5">İşlem</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ordersError && (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="text-center text-destructive py-12 font-medium"
                  >
                    Müşteri bilgileri yüklenemedi.
                  </TableCell>
                </TableRow>
              )}
              {!ordersError && uniqueCustomers.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="text-center py-16 text-muted-foreground"
                  >
                    <div className="flex flex-col items-center justify-center">
                      <Users className="w-11 h-11 text-muted-foreground/60 mb-3" />
                      <p className="text-base font-semibold text-foreground">
                        Henüz müşteri bulunmuyor
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
              {uniqueCustomers.map((customer, i) => {
                const initials =
                  customer.name?.substring(0, 2).toUpperCase() || "MÜ";
                const totalCount = customer.webOrders + customer.customOrders;

                return (
                  <TableRow
                    key={`${customer.email}-${customer.phone}-${i}`}
                    className="hover:bg-muted/40 transition-colors"
                  >
                    <TableCell className="pl-5">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9 border border-border">
                          <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
                            {initials}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-semibold text-foreground">
                          {customer.name}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm text-foreground">{customer.email}</div>
                      <div className="text-xs text-muted-foreground">
                        {customer.phone}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1.5">
                        {customer.webOrders > 0 && (
                          <Badge
                            variant="outline"
                            className="text-[11px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
                          >
                            Web
                          </Badge>
                        )}
                        {customer.customOrders > 0 && (
                          <Badge
                            variant="outline"
                            className="text-[11px] font-semibold bg-primary/10 text-primary border-primary/30"
                          >
                            Özel Sipariş
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm font-medium tabular-nums">
                      {totalCount}
                      {customer.webOrders > 0 && customer.customOrders > 0 && (
                        <span className="text-xs text-muted-foreground ml-1">
                          ({customer.webOrders}W / {customer.customOrders}Ö)
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="font-bold tabular-nums text-foreground">
                      ₺{customer.totalSpent.toLocaleString("tr-TR")}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(customer.lastOrder).toLocaleDateString("tr-TR", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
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
                          {customer.webOrders > 0 && (
                            <DropdownMenuItem
                              render={
                                <Link
                                  href="/admin/orders"
                                  className="cursor-pointer flex items-center"
                                />
                              }
                            >
                              <ShoppingBag className="w-4 h-4 mr-2" /> Web Siparişleri
                            </DropdownMenuItem>
                          )}
                          {customer.customOrders > 0 && (
                            <DropdownMenuItem
                              render={
                                <Link
                                  href={`/admin/custom-orders?query=${encodeURIComponent(
                                    customer.phone !== "-" ? customer.phone : customer.name
                                  )}`}
                                  className="cursor-pointer flex items-center"
                                />
                              }
                            >
                              <FileSpreadsheet className="w-4 h-4 mr-2" /> Özel Siparişleri Gör
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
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
