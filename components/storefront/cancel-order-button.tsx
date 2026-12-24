"use client";

import { useState } from "react";
import { cancelMyOrder } from "@/app/actions/order";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "@/components/ui/toast";
import { XCircle } from "lucide-react";

export function CancelOrderButton({ orderId }: { orderId: string }) {
  const [loading, setLoading] = useState(false);

  const handleCancel = async () => {
    setLoading(true);
    const result = await cancelMyOrder(orderId);
    setLoading(false);

    if (result.error) {
      toast.add({
        title: "İptal Edilemedi",
        description: result.error,
        type: "error",
      } as any);
    } else {
      toast.add({
        title: "Sipariş İptal Edildi",
        description: "Siparişiniz başarıyla iptal edildi.",
        type: "success",
      } as any);
    }
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger
        render={
          <Button
            variant="outline"
            disabled={loading}
            className="rounded-xl border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive h-11 px-4 font-bold w-full sm:w-auto"
          />
        }
      >
        <XCircle className="w-4 h-4 mr-1.5" />
        {loading ? "İptal Ediliyor..." : "İptal Et"}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Siparişi iptal etmek istiyor musunuz?</AlertDialogTitle>
          <AlertDialogDescription>
            Bu işlem geri alınamaz. Siparişiniz iptal edilecek ve ürün stokları serbest bırakılacaktır.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Vazgeç</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={handleCancel}>
            Evet, İptal Et
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
