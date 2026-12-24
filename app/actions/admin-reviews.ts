"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { supabase, error: "Yetkisiz erişim." };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    return { supabase, error: "Yönetici yetkisi gereklidir." };
  }

  return { supabase, error: null };
}

export async function updateReviewStatus(
  reviewId: string,
  status: "approved" | "pending" | "rejected"
) {
  const { supabase, error: authError } = await requireAdmin();
  if (authError) return { error: authError };

  const { error } = await supabase
    .from("reviews")
    .update({ status })
    .eq("id", reviewId);

  if (error) {
    console.error("Review status update error:", error);
    return { error: "Yorum durumu güncellenemedi." };
  }

  revalidatePath("/admin/reviews");
  revalidatePath("/api/feed/google-reviews.xml");
  return { success: true };
}

export async function deleteReview(reviewId: string) {
  const { supabase, error: authError } = await requireAdmin();
  if (authError) return { error: authError };

  const { error } = await supabase
    .from("reviews")
    .delete()
    .eq("id", reviewId);

  if (error) {
    console.error("Review delete error:", error);
    return { error: "Yorum silinemedi." };
  }

  revalidatePath("/admin/reviews");
  revalidatePath("/api/feed/google-reviews.xml");
  return { success: true };
}
