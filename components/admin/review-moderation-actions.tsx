"use client";

import { useState } from "react";
import { updateReviewStatus, deleteReview } from "@/app/actions/admin-reviews";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { Check, EyeOff, Trash2 } from "lucide-react";

interface ReviewModerationActionsProps {
  reviewId: string;
  currentStatus: string;
}

export function ReviewModerationActions({
  reviewId,
  currentStatus,
}: ReviewModerationActionsProps) {
  const [loading, setLoading] = useState(false);

  const handleStatus = async (status: "approved" | "rejected") => {
    setLoading(true);
    const res = await updateReviewStatus(reviewId, status);
    setLoading(false);

    if (res.error) {
      toast.add({ title: "Hata", description: res.error, type: "error" } as any);
    } else {
      toast.add({
        title: "Güncellendi",
        description:
          status === "approved" ? "Yorum onaylandı." : "Yorum gizlendi.",
        type: "success",
      } as any);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Bu yorumu kalıcı olarak silmek istediğinize emin misiniz?")) {
      return;
    }
    setLoading(true);
    const res = await deleteReview(reviewId);
    setLoading(false);

    if (res.error) {
      toast.add({ title: "Hata", description: res.error, type: "error" } as any);
    } else {
      toast.add({
        title: "Silindi",
        description: "Yorum kalıcı olarak silindi.",
        type: "success",
      } as any);
    }
  };

  return (
    <div className="flex items-center gap-2">
      {currentStatus !== "approved" && (
        <Button
          size="sm"
          variant="outline"
          disabled={loading}
          onClick={() => handleStatus("approved")}
          className="h-8 px-2.5 text-xs text-success border-success/40 hover:bg-success/10"
        >
          <Check className="w-3.5 h-3.5 mr-1" /> Onayla
        </Button>
      )}
      {currentStatus === "approved" && (
        <Button
          size="sm"
          variant="outline"
          disabled={loading}
          onClick={() => handleStatus("rejected")}
          className="h-8 px-2.5 text-xs text-muted-foreground"
        >
          <EyeOff className="w-3.5 h-3.5 mr-1" /> Gizle
        </Button>
      )}
      <Button
        size="sm"
        variant="ghost"
        disabled={loading}
        onClick={handleDelete}
        className="h-8 w-8 p-0 text-destructive hover:bg-destructive/10"
        title="Yorumu Sil"
      >
        <Trash2 className="w-4 h-4" />
      </Button>
    </div>
  );
}
