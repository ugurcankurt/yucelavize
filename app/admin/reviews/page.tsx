import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Star, MessageSquare } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ReviewModerationActions } from "@/components/admin/review-moderation-actions";

export default async function AdminReviewsPage() {
  const supabase = await createClient();

  const { data: reviews } = await supabase
    .from("reviews")
    .select(
      `
      id,
      user_name,
      rating,
      comment,
      status,
      images,
      created_at,
      product:products (
        id,
        name,
        slug
      )
    `
    )
    .order("created_at", { ascending: false });

  const safeReviews = reviews || [];
  const approvedCount = safeReviews.filter((r) => r.status === "approved").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight flex items-center gap-2.5">
            <MessageSquare className="w-7 h-7 text-primary" /> Müşteri Yorumları
          </h2>
          <p className="text-muted-foreground mt-1 text-sm">
            Toplam {safeReviews.length} yorum ({approvedCount} yayında). Onaylı yorumlar otomatik olarak Google Ürün Yorumları feed&apos;ine aktarılır.
          </p>
        </div>
      </div>

      {safeReviews.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-muted-foreground">
            Henüz müşteri yorumu bulunmuyor.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {safeReviews.map((review: any) => {
            const product = Array.isArray(review.product)
              ? review.product[0]
              : review.product;

            return (
              <Card key={review.id} className="border-border/60">
                <CardContent className="p-5 flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-bold text-foreground">
                        {review.user_name || "Müşteri"}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-3.5 h-3.5 ${
                              star <= review.rating
                                ? "fill-amber-400 text-amber-400"
                                : "fill-muted text-muted"
                            }`}
                          />
                        ))}
                      </div>
                      <Badge
                        variant={
                          review.status === "rejected"
                            ? "destructive"
                            : "secondary"
                        }
                        className={
                          review.status === "approved"
                            ? "text-[11px] bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
                            : review.status === "rejected"
                              ? "text-[11px]"
                              : "text-[11px] bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30"
                        }
                      >
                        {review.status === "approved"
                          ? "Yayında"
                          : review.status === "rejected"
                            ? "Gizli"
                            : "Bekliyor"}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {new Date(review.created_at).toLocaleDateString("tr-TR")}
                      </span>
                    </div>

                    {product && (
                      <p className="text-xs text-muted-foreground">
                        Ürün:{" "}
                        <Link
                          href={`/products/${product.slug}`}
                          target="_blank"
                          className="font-semibold text-primary hover:underline"
                        >
                          {product.name}
                        </Link>
                      </p>
                    )}

                    <p className="text-sm text-foreground leading-relaxed">
                      {review.comment}
                    </p>

                    {Array.isArray(review.images) && review.images.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-2">
                        {review.images.map((img: string, idx: number) => (
                          <a
                            key={idx}
                            href={img}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="relative w-14 h-14 rounded-lg overflow-hidden border border-border block"
                          >
                            <Image
                              src={img}
                              alt="Yorum görseli"
                              fill
                              sizes="56px"
                              className="object-cover"
                            />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="shrink-0">
                    <ReviewModerationActions
                      reviewId={review.id}
                      currentStatus={review.status}
                    />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
