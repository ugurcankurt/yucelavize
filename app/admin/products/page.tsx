import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Edit,
  Trash2,
  Search,
  PackageOpen,
  MoreHorizontal,
  Download,
} from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default async function AdminProducts({
  searchParams,
}: {
  searchParams?: Promise<{ query?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const query = resolvedSearchParams?.query || "";
  const supabase = await createClient();

  let productsQuery = supabase
    .from("products")
    .select("id, name, sku, price, discounted_price, stock, images, features")
    .order("created_at", { ascending: false });

  if (query) {
    productsQuery = productsQuery.ilike("name", `%${query}%`);
  }

  const { data: products, error } = await productsQuery;

  async function deleteProduct(formData: FormData) {
    "use server";
    const id = formData.get("id") as string;
    if (!id) return;
    const supabase = await createClient();
    await supabase.from("products").delete().eq("id", id);
    revalidatePath("/admin/products");
    revalidatePath("/");
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Ürünler"
        description="Kataloğunuzdaki tüm avize ve aydınlatma ürünlerini yönetin."
        count={products?.length || 0}
        action={{ href: "/admin/products/new", label: "Yeni Ürün" }}
      >
        <form className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            name="query"
            defaultValue={query}
            placeholder="Ürün adı ara..."
            className="w-full h-10 pl-9 pr-4 bg-background border border-border rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
          />
        </form>
        <Button
          variant="outline"
          size="sm"
          nativeButton={false}
          className="h-10 rounded-xl shrink-0 font-semibold"
          render={<a href="/api/admin/export?type=products" download />}
        >
          <Download className="w-4 h-4 mr-1.5" /> CSV
        </Button>
      </AdminPageHeader>

      <Card className="overflow-hidden rounded-2xl border-border/60 shadow-sm">
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/40">
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-[76px] pl-5">Görsel</TableHead>
                <TableHead>Ürün Adı &amp; Varyasyonlar</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Fiyat</TableHead>
                <TableHead>Stok</TableHead>
                <TableHead className="text-right pr-5">İşlemler</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {error && (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center py-12 text-destructive font-medium"
                  >
                    Veriler yüklenirken hata oluştu.
                  </TableCell>
                </TableRow>
              )}

              {!error && (!products || products.length === 0) && (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center py-16 text-muted-foreground"
                  >
                    <div className="flex flex-col items-center justify-center">
                      <PackageOpen className="w-11 h-11 text-muted-foreground/60 mb-3" />
                      <p className="text-base font-semibold text-foreground">
                        Kayıtlı ürün bulunamadı
                      </p>
                      <p className="text-sm mt-1">
                        {query
                          ? "Arama kriterlerinize uyan ürün yok."
                          : "Sisteme henüz hiç ürün eklenmemiş."}
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              )}

              {products?.map((product) => {
                const variations =
                  product.features?.variations || product.features?.colors || [];
                const mainImage = product.images?.[0];

                return (
                  <TableRow
                    key={product.id}
                    className="hover:bg-muted/40 transition-colors"
                  >
                    <TableCell className="pl-5">
                      <Link
                        href={`/admin/products/${product.id}`}
                        className="block relative w-12 h-12 rounded-xl overflow-hidden border border-border/70 bg-muted"
                      >
                        {mainImage ? (
                          <Image
                            src={mainImage}
                            alt={product.name}
                            fill
                            className="object-cover"
                            sizes="48px"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <PackageOpen className="w-5 h-5 text-muted-foreground" />
                          </div>
                        )}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link
                        href={`/admin/products/${product.id}`}
                        className="font-semibold text-foreground hover:text-primary transition-colors line-clamp-1"
                      >
                        {product.name}
                      </Link>
                      {variations.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1 mt-1.5">
                          {variations.map((v: string) => (
                            <span
                              key={v}
                              className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-muted text-muted-foreground border border-border/60"
                            >
                              {v}
                            </span>
                          ))}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground font-mono text-xs">
                      {product.sku || "—"}
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {product.discounted_price &&
                      product.discounted_price < product.price ? (
                        <div className="flex flex-col">
                          <span className="font-bold text-foreground">
                            ₺{Number(product.discounted_price).toLocaleString("tr-TR")}
                          </span>
                          <span className="text-xs text-muted-foreground line-through">
                            ₺{Number(product.price).toLocaleString("tr-TR")}
                          </span>
                        </div>
                      ) : (
                        <span className="font-semibold text-foreground">
                          ₺{Number(product.price).toLocaleString("tr-TR")}
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={product.stock === 0 ? "destructive" : "outline"}
                        className={
                          product.stock > 10
                            ? "font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
                            : product.stock > 0
                              ? "font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30"
                              : "font-semibold"
                        }
                      >
                        {product.stock === 0 ? "Tükendi" : `${product.stock} adet`}
                      </Badge>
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
                                href={`/admin/products/${product.id}`}
                                className="cursor-pointer flex items-center"
                              />
                            }
                          >
                            <Edit className="w-4 h-4 mr-2" /> Düzenle
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <form action={deleteProduct}>
                            <input type="hidden" name="id" value={product.id} />
                            <button type="submit" className="w-full">
                              <DropdownMenuItem className="text-destructive focus:bg-destructive/10 cursor-pointer">
                                <Trash2 className="w-4 h-4 mr-2" /> Sil
                              </DropdownMenuItem>
                            </button>
                          </form>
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
