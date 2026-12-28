"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { verifyReviewToken } from "@/lib/review-token";

function revalidateReviewSurfaces() {
  revalidatePath("/products");
  revalidatePath("/kategori", "layout");
  revalidatePath("/api/feed/google-reviews.xml");
  revalidatePath("/admin/reviews");
}

export async function addReview(productId: string, rating: number, comment: string, images: string[] = []) {
  const supabase = await createClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: "Yorum yapmak için giriş yapmalısınız." };
  }

  // Check if the user actually bought the product and it was delivered
  const { data: hasBought, error: orderError } = await supabase
    .from("orders")
    .select(`
      id,
      order_items!inner (
        product_id
      )
    `)
    .eq("user_id", user.id)
    .eq("status", "delivered")
    .eq("order_items.product_id", productId)
    .limit(1);

  if (orderError) {
    console.error("Error checking order history:", orderError);
    return { error: "Sipariş geçmişi kontrol edilemedi." };
  }

  if (!hasBought || hasBought.length === 0) {
    return { error: "Sadece ürünü satın alan ve siparişi teslim edilen müşteriler yorum yapabilir." };
  }

  // Get user_metadata full_name
  const userName = user.user_metadata?.full_name || user.email?.split("@")[0] || "Müşteri";

  // Insert the review
  const { error: insertError } = await supabase
    .from("reviews")
    .insert({
      product_id: productId,
      user_id: user.id,
      user_name: userName,
      rating,
      comment,
      status: "approved",
      images: images || []
    });

  if (insertError) {
    if (insertError.code === '23505') { // Unique constraint violation
      return { error: "Bu ürüne zaten yorum yaptınız." };
    }
    console.error("Error adding review:", insertError);
    return { error: "Yorum eklenirken bir hata oluştu." };
  }

  revalidateReviewSurfaces();
  
  return { success: true };
}

export interface ReviewTokenVerificationResult {
  eligible: boolean;
  alreadyReviewed: boolean;
  shortOrderId?: string;
  customerName?: string;
  isAuthenticated?: boolean;
}

export async function verifyReviewTokenAction(
  token: string,
  productId: string
): Promise<ReviewTokenVerificationResult> {
  const payload = verifyReviewToken(token);
  if (!payload || payload.productId !== productId) {
    return { eligible: false, alreadyReviewed: false };
  }

  const supabase = await createClient();
  const [{ data, error }, { data: authData }] = await Promise.all([
    supabase.rpc("verify_order_review_eligibility", {
      p_order_id: payload.orderId,
      p_email: payload.email,
      p_product_id: productId,
    }),
    supabase.auth.getUser(),
  ]);

  if (error || !data) {
    console.error("Review token eligibility RPC error:", error);
    return { eligible: false, alreadyReviewed: false };
  }

  const parsed = data as {
    eligible?: boolean;
    alreadyReviewed?: boolean;
    shortOrderId?: string;
    customerName?: string;
  };

  return {
    eligible: Boolean(parsed.eligible),
    alreadyReviewed: Boolean(parsed.alreadyReviewed),
    shortOrderId: parsed.shortOrderId,
    customerName: parsed.customerName,
    isAuthenticated: Boolean(authData?.user),
  };
}

export async function addReviewByToken(
  token: string,
  productId: string,
  rating: number,
  comment: string,
  images: string[] = []
) {
  const payload = verifyReviewToken(token);
  if (!payload || payload.productId !== productId) {
    return { error: "Değerlendirme bağlantısı geçersiz veya süresi dolmuş." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("submit_verified_order_review", {
    p_order_id: payload.orderId,
    p_email: payload.email,
    p_product_id: productId,
    p_rating: rating,
    p_comment: comment,
    p_images: images || [],
  });

  if (error) {
    console.error("submit_verified_order_review RPC error:", error);
    return { error: "Yorum eklenirken bir hata oluştu." };
  }

  const result = data as { success?: boolean; error?: string } | null;
  if (!result || result.error) {
    return { error: result?.error || "Yorum eklenirken bir hata oluştu." };
  }

  revalidateReviewSurfaces();
  return { success: true };
}

export async function getReviewsWithPhotos() {
  const supabase = await createClient();
  const { data: reviews, error } = await supabase
    .from("reviews")
    .select(`
      id,
      user_id,
      rating,
      comment,
      user_name,
      created_at,
      images,
      products (
        name,
        slug
      )
    `)
    .eq("status", "approved")
    .not("images", "eq", "{}")
    .not("images", "is", null)
    .order("created_at", { ascending: false })
    .limit(10);

  if (error || !reviews) {
    console.error("Error fetching photo reviews:", error);
    return [];
  }

  const filteredReviews = reviews.filter(r => r.images && r.images.length > 0);
  
  if (filteredReviews.length === 0) return [];

  // Fetch profiles to get avatars
  const userIds = [...new Set(filteredReviews.map(r => r.user_id).filter(Boolean))];
  
  let profileMap: Record<string, string> = {};
  if (userIds.length > 0) {
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, avatar_url")
      .in("id", userIds);
      
    if (profiles) {
      profileMap = profiles.reduce((acc, p) => {
        if (p.avatar_url) acc[p.id] = p.avatar_url;
        return acc;
      }, {} as Record<string, string>);
    }
  }

  return filteredReviews.map(r => ({
    ...r,
    user_avatar: r.user_id ? profileMap[r.user_id] || null : null
  }));
}

export async function checkReviewEligibility(productId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;

  const { data: orderItem } = await supabase
    .from("order_items")
    .select(`
      id,
      orders!inner(user_id, status)
    `)
    .eq("product_id", productId)
    .eq("orders.user_id", user.id)
    .eq("orders.status", "delivered")
    .limit(1);

  if (!orderItem || orderItem.length === 0) return false;

  const { data: existingReview } = await supabase
    .from("reviews")
    .select("id")
    .eq("product_id", productId)
    .eq("user_id", user.id)
    .limit(1);

  if (existingReview && existingReview.length > 0) return false;

  return true;
}
