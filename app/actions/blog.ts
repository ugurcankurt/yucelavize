"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Yetkisiz işlem: Giriş yapmalısınız.");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    throw new Error("Yetkisiz işlem: Yönetici yetkisi gereklidir.");
  }

  return { supabase, user };
}

function slugifyTurkish(text: string): string {
  return text
    .toLowerCase()
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export async function createBlogCategory(name: string) {
  try {
    const { supabase } = await requireAdmin();
    const trimmed = name.trim();
    if (!trimmed) return { error: "Kategori adı boş olamaz." };

    const slug = slugifyTurkish(trimmed);
    const { data, error } = await supabase
      .from("blog_categories")
      .insert({ name: trimmed, slug })
      .select("id, name, slug")
      .single();

    if (error) {
      if (error.code === "23505") {
        return { error: "Bu isimde bir blog kategorisi zaten var." };
      }
      return { error: "Blog kategorisi oluşturulamadı." };
    }

    revalidatePath("/admin/blog");
    revalidatePath("/blog");
    return { category: data };
  } catch (err: any) {
    return { error: err.message || "Yetkisiz işlem." };
  }
}

export async function deleteBlogPost(id: string) {
  const { supabase } = await requireAdmin();

  const { error } = await supabase
    .from("blog_posts")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("Error deleting blog post:", error);
    throw new Error("Blog yazısı silinemedi.");
  }

  revalidatePath("/admin/blog");
  revalidatePath("/admin/seo");
  revalidatePath("/blog");
}

export async function createBlogPost(formData: FormData) {
  const { supabase, user } = await requireAdmin();

  const title = (formData.get("title") as string || "").trim();
  const slug = (formData.get("slug") as string || "").trim() || slugifyTurkish(title);
  const excerpt = (formData.get("excerpt") as string || "").trim();
  const content = (formData.get("content") as string || "").trim();
  const seo_title = (formData.get("seo_title") as string || "").trim();
  const seo_description = (formData.get("seo_description") as string || "").trim();
  const is_published = formData.get("is_published") === "true";
  const cover_image_url = (formData.get("cover_image_url") as string || "").trim() || null;
  const category_id = (formData.get("category_id") as string || "").trim() || null;

  const { error } = await supabase
    .from("blog_posts")
    .insert({
      title,
      slug,
      excerpt,
      content,
      seo_title: seo_title || null,
      seo_description: seo_description || null,
      is_published,
      cover_image_url,
      category_id,
      author_id: user.id,
      published_at: is_published ? new Date().toISOString() : null,
    });

  if (error) {
    console.error("Error creating blog post:", error);
    throw new Error("Blog yazısı oluşturulamadı.");
  }

  revalidatePath("/admin/blog");
  revalidatePath("/admin/seo");
  revalidatePath("/blog");
  redirect("/admin/blog");
}

export async function updateBlogPost(id: string, formData: FormData) {
  const { supabase } = await requireAdmin();

  const title = (formData.get("title") as string || "").trim();
  const slug = (formData.get("slug") as string || "").trim() || slugifyTurkish(title);
  const excerpt = (formData.get("excerpt") as string || "").trim();
  const content = (formData.get("content") as string || "").trim();
  const seo_title = (formData.get("seo_title") as string || "").trim();
  const seo_description = (formData.get("seo_description") as string || "").trim();
  const is_published = formData.get("is_published") === "true";
  const cover_image_url = (formData.get("cover_image_url") as string || "").trim();
  const category_id = (formData.get("category_id") as string || "").trim() || null;

  const { data: currentPost } = await supabase
    .from("blog_posts")
    .select("is_published")
    .eq("id", id)
    .single();

  const published_at =
    is_published && !currentPost?.is_published
      ? new Date().toISOString()
      : is_published
        ? undefined
        : null;

  const updateData: Record<string, any> = {
    title,
    slug,
    excerpt,
    content,
    seo_title: seo_title || null,
    seo_description: seo_description || null,
    is_published,
    category_id,
    updated_at: new Date().toISOString(),
  };

  if (cover_image_url) {
    updateData.cover_image_url = cover_image_url;
  }

  if (published_at !== undefined) {
    updateData.published_at = published_at;
  }

  const { error } = await supabase
    .from("blog_posts")
    .update(updateData)
    .eq("id", id);

  if (error) {
    console.error("Error updating blog post:", error);
    throw new Error("Blog yazısı güncellenemedi.");
  }

  revalidatePath("/admin/blog");
  revalidatePath("/admin/seo");
  revalidatePath("/blog");
  revalidatePath(`/blog/${slug}`);
  redirect("/admin/blog");
}
