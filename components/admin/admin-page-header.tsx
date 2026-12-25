import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import Link from "next/link";
import React from "react";

interface AdminPageHeaderProps {
  title: string;
  description?: string;
  count?: number;
  action?: {
    href: string;
    label: string;
  };
  children?: React.ReactNode;
}

export function AdminPageHeader({
  title,
  description,
  count,
  action,
  children,
}: AdminPageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
      <div className="space-y-1 min-w-0">
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground truncate">
            {title}
          </h1>
          {typeof count === "number" && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-muted text-muted-foreground border border-border/60">
              {count}
            </span>
          )}
        </div>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        {children}
        {action && (
          <Button
            nativeButton={false}
            className="rounded-xl font-semibold shadow-sm"
            render={<Link href={action.href} />}
          >
            <Plus className="mr-1.5 h-4 w-4" /> {action.label}
          </Button>
        )}
      </div>
    </div>
  );
}
