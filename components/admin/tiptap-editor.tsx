"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import {
  Bold,
  Italic,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Link2,
  Unlink,
  ImagePlus,
  Undo2,
  Redo2,
  Loader2,
} from "lucide-react";
import { Toggle } from "@/components/ui/toggle";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { buildSeoStorageFilename, convertToWebP } from "@/lib/utils/image";

interface TiptapEditorProps {
  content: string;
  onChange: (content: string) => void;
}

const MenuBar = ({ editor }: { editor: any }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  if (!editor) {
    return null;
  }

  const handleSetLink = () => {
    const previousUrl = editor.getAttributes("link").href || "";
    const url = window.prompt(
      "Bağlantı URL'sini girin (ör. /kategori/modern-avize veya https://...):",
      previousUrl
    );
    if (url === null) return;
    if (url.trim() === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: url.trim() })
      .run();
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const altText =
      window.prompt("Görsel açıklaması (SEO Alt Metni ve Dosya Adı):", "") ||
      "Yücel Avize Modern Aydınlatma Görseli";

    setUploadingImage(true);
    try {
      const supabase = createClient();
      const webpFile = await convertToWebP(file, {
        maxWidth: 1200,
        maxHeight: 1200,
        quality: 0.82,
      });
      const fileName = buildSeoStorageFilename(altText, "yucel-avize-blog");

      const { error: uploadError } = await supabase.storage
        .from("blog-images")
        .upload(fileName, webpFile);

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from("blog-images")
        .getPublicUrl(fileName);

      editor
        .chain()
        .focus()
        .setImage({ src: publicUrlData.publicUrl, alt: altText })
        .run();
    } catch (err) {
      console.error("Inline blog image upload failed:", err);
      alert("Görsel yüklenirken bir hata oluştu.");
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-1 p-1.5 bg-muted/50 border-b border-border rounded-t-md">
      <Toggle
        size="sm"
        pressed={editor.isActive("bold")}
        onPressedChange={() => editor.chain().focus().toggleBold().run()}
        aria-label="Kalın"
        title="Kalın"
      >
        <Bold className="h-4 w-4" />
      </Toggle>
      <Toggle
        size="sm"
        pressed={editor.isActive("italic")}
        onPressedChange={() => editor.chain().focus().toggleItalic().run()}
        aria-label="İtalik"
        title="İtalik"
      >
        <Italic className="h-4 w-4" />
      </Toggle>

      <div className="w-[1px] h-4 bg-border mx-1" />

      <Toggle
        size="sm"
        pressed={editor.isActive("heading", { level: 2 })}
        onPressedChange={() =>
          editor.chain().focus().toggleHeading({ level: 2 }).run()
        }
        aria-label="Başlık H2"
        title="Alt Başlık (H2)"
      >
        <Heading2 className="h-4 w-4" />
      </Toggle>
      <Toggle
        size="sm"
        pressed={editor.isActive("heading", { level: 3 })}
        onPressedChange={() =>
          editor.chain().focus().toggleHeading({ level: 3 }).run()
        }
        aria-label="Başlık H3"
        title="Alt Başlık (H3)"
      >
        <Heading3 className="h-4 w-4" />
      </Toggle>

      <div className="w-[1px] h-4 bg-border mx-1" />

      <Toggle
        size="sm"
        pressed={editor.isActive("bulletList")}
        onPressedChange={() => editor.chain().focus().toggleBulletList().run()}
        aria-label="Madde Listesi"
        title="Madde Listesi"
      >
        <List className="h-4 w-4" />
      </Toggle>
      <Toggle
        size="sm"
        pressed={editor.isActive("orderedList")}
        onPressedChange={() => editor.chain().focus().toggleOrderedList().run()}
        aria-label="Numaralı Liste"
        title="Numaralı Liste"
      >
        <ListOrdered className="h-4 w-4" />
      </Toggle>
      <Toggle
        size="sm"
        pressed={editor.isActive("blockquote")}
        onPressedChange={() => editor.chain().focus().toggleBlockquote().run()}
        aria-label="Alıntı"
        title="Alıntı"
      >
        <Quote className="h-4 w-4" />
      </Toggle>

      <div className="w-[1px] h-4 bg-border mx-1" />

      <Toggle
        size="sm"
        pressed={editor.isActive("link")}
        onPressedChange={handleSetLink}
        aria-label="Link Ekle"
        title="Link Ekle / Düzenle"
      >
        <Link2 className="h-4 w-4" />
      </Toggle>
      {editor.isActive("link") && (
        <Toggle
          size="sm"
          pressed={false}
          onPressedChange={() => editor.chain().focus().unsetLink().run()}
          aria-label="Linki Kaldır"
          title="Linki Kaldır"
        >
          <Unlink className="h-4 w-4" />
        </Toggle>
      )}

      <Toggle
        size="sm"
        pressed={false}
        disabled={uploadingImage}
        onPressedChange={() => fileInputRef.current?.click()}
        aria-label="Görsel Ekle"
        title="Yazı İçi Görsel Yükle"
      >
        {uploadingImage ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <ImagePlus className="h-4 w-4" />
        )}
      </Toggle>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleImageUpload}
      />

      <div className="w-[1px] h-4 bg-border mx-1" />

      <Toggle
        size="sm"
        pressed={false}
        disabled={!editor.can().undo()}
        onPressedChange={() => editor.chain().focus().undo().run()}
        aria-label="Geri Al"
        title="Geri Al"
      >
        <Undo2 className="h-4 w-4" />
      </Toggle>
      <Toggle
        size="sm"
        pressed={false}
        disabled={!editor.can().redo()}
        onPressedChange={() => editor.chain().focus().redo().run()}
        aria-label="İleri Al"
        title="İleri Al"
      >
        <Redo2 className="h-4 w-4" />
      </Toggle>
    </div>
  );
};

export function TiptapEditor({ content, onChange }: TiptapEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [2, 3],
        },
        link: {
          openOnClick: false,
          HTMLAttributes: {
            class: "text-primary underline underline-offset-4",
          },
        },
      }),
      Image.configure({
        inline: false,
        allowBase64: false,
      }),
    ],
    content,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "prose prose-sm sm:prose-base dark:prose-invert max-w-none p-4 min-h-[340px] focus:outline-none focus:ring-0",
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  useEffect(() => {
    if (editor && content !== editor.getHTML() && content !== undefined) {
      editor.commands.setContent(content);
    }
  }, [content, editor]);

  return (
    <div className="border border-input rounded-md bg-background focus-within:ring-2 focus-within:ring-ring focus-within:border-ring overflow-hidden">
      <MenuBar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  );
}
