import { AdminFormLayout } from "@/components/admin/admin-form-layout";
import { CustomOrderForm } from "@/components/admin/custom-order-form";

export default function NewCustomOrderPage() {
  return (
    <AdminFormLayout
      title="Yeni Özel Tasarım Sipariş Formu"
      description="WhatsApp, e-posta veya showroom üzerinden alınan özel tasarım siparişini kaydedin, müşteriye mail gönderin ve kurumsal PDF oluşturun."
      backHref="/admin/custom-orders"
      maxWidth="max-w-7xl"
      noWrapper
    >
      <CustomOrderForm />
    </AdminFormLayout>
  );
}
