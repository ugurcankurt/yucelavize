import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import React from "react";

interface AdminFormLayoutProps {
  title: string;
  description?: string;
  backHref: string;
  children: React.ReactNode;
  maxWidth?: "max-w-2xl" | "max-w-4xl" | "max-w-6xl" | "max-w-7xl" | "max-w-none";
  noWrapper?: boolean;
}

export function AdminFormLayout({
  title,
  description,
  backHref,
  children,
  maxWidth = "max-w-2xl",
  noWrapper = false,
}: AdminFormLayoutProps) {
  return (
    <div className={`${maxWidth} mx-auto space-y-6 w-full`}>
      <div className="flex items-center gap-3.5">
        <Button
          variant="outline"
          size="icon"
          nativeButton={false}
          className="rounded-xl h-10 w-10 shrink-0"
          render={<Link href={backHref} aria-label="Geri dön" />}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-foreground truncate">
            {title}
          </h1>
          {description && (
            <p className="text-sm text-muted-foreground mt-0.5">{description}</p>
          )}
        </div>
      </div>

      {noWrapper ? (
        children
      ) : (
        <div className="rounded-2xl border border-border/60 bg-card p-6 sm:p-8 shadow-sm">
          {children}
        </div>
      )}
    </div>
  );
}
