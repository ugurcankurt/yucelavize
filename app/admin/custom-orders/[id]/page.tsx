import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, MailCheck } from "lucide-react";
import { CustomOrderForm } from "@/components/admin/custom-order-form";
import { CustomOrderPdfActions } from "@/components/admin/custom-order-pdf-actions";
import { CustomOrderRecord } from "@/app/actions/custom-orders";

export default async function CustomOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: order, error }, { data: bankSettings }] = await Promise.all([
    supabase.from("custom_orders").select("*").eq("id", id).single(),
    supabase.from("settings").select("value").eq("key", "bank_info").single(),
  ]);

  if (error || !order) {
    return notFound();
  }

  const typedOrder = order as CustomOrderRecord;
  const banks = bankSettings?.value
    ? Array.isArray(bankSettings.value)
      ? bankSettings.value
      : [bankSettings.value]
    : [];

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <Button
            variant="outline"
            size="icon"
            nativeButton={false}
            className="rounded-xl h-10 w-10 shrink-0"
            render={<Link href="/admin/custom-orders" aria-label="Geri dön" />}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Özel Sipariş Düzenle
              </h1>
              <Badge variant="outline" className="font-mono font-bold text-primary border-primary/30 bg-primary/5">
                {typedOrder.order_code}
              </Badge>
              {typedOrder.email_sent_at && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  <MailCheck className="w-3.5 h-3.5" />
                  Mail:{" "}
                  {new Date(typedOrder.email_sent_at).toLocaleDateString("tr-TR", {
                    day: "2-digit",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              )}
            </div>
            <p className="text-sm text-muted-foreground mt-0.5 truncate">
              {typedOrder.customer_first_name} {typedOrder.customer_last_name} — {typedOrder.product_title}
            </p>
          </div>
        </div>

        <CustomOrderPdfActions order={typedOrder} banks={banks} />
      </div>

      <CustomOrderForm initialData={typedOrder} />
    </div>
  );
}
