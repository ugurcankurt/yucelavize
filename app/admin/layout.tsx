import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/admin/app-sidebar";
import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuGroup,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import Link from "next/link";
import { LogOut, Settings, ExternalLink, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { logout } from "@/app/actions/auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    redirect("/");
  }

  const userInitials = user.email ? user.email.substring(0, 2).toUpperCase() : "AD";

  return (
    <SidebarProvider>
      <AppSidebar />
      <main className="flex-1 overflow-auto bg-muted/30 dark:bg-background min-h-screen flex flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border/60 px-4 sm:px-6 bg-background/85 backdrop-blur-md">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <SidebarTrigger className="shrink-0" />
            <div className="h-4 w-px bg-border hidden sm:block shrink-0" />
            <AdminBreadcrumb />
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              className="hidden md:inline-flex rounded-xl h-9 text-xs font-semibold"
              render={<Link href="/admin/products/new" />}
            >
              <Plus className="w-3.5 h-3.5 mr-1.5" /> Yeni Ürün
            </Button>

            <Button
              variant="ghost"
              size="sm"
              nativeButton={false}
              className="hidden sm:inline-flex rounded-xl h-9 text-xs font-semibold text-muted-foreground hover:text-foreground"
              render={<Link href="/" target="_blank" rel="noopener noreferrer" />}
            >
              Mağaza <ExternalLink className="w-3.5 h-3.5 ml-1.5" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    className="relative h-9 px-2 rounded-full flex items-center gap-2 hover:bg-muted/70"
                  >
                    <Avatar className="h-8 w-8 border border-border">
                      <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
                        {userInitials}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden lg:inline text-xs font-semibold text-foreground pr-1">
                      Yönetici
                    </span>
                  </Button>
                }
              />
              <DropdownMenuContent className="w-56 rounded-xl" align="end">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-semibold leading-none">Yönetici</p>
                      <p className="text-xs leading-none text-muted-foreground truncate">
                        {user.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  render={
                    <Link href="/admin/settings" className="flex items-center cursor-pointer" />
                  }
                >
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Ayarlar</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <form action={logout}>
                  <button type="submit" className="w-full">
                    <DropdownMenuItem className="text-destructive focus:bg-destructive/10 cursor-pointer flex items-center">
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Çıkış Yap</span>
                    </DropdownMenuItem>
                  </button>
                </form>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <div className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl w-full mx-auto">
          {children}
        </div>
      </main>
    </SidebarProvider>
  );
}
