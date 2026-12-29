"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Search,
  Heart,
  ChevronDown,
  User,
  Package,
  MapPinIcon,
  Settings,
  LogOut,
} from "lucide-react";
import { CartIcon } from "@/components/storefront/cart-icon";
import { UserAvatar } from "@/components/storefront/user-avatar";
import { cn } from "@/lib/utils";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { SearchBar } from "./search-bar";

import { createClient } from "@/lib/supabase/client";
import { getCategorySeoImage, getCollectionSeoImage } from "@/lib/seo-images";

interface NavbarProps {
  categories?: any[];
  collections?: any[];
}
export function Navbar({ categories = [], collections = [] }: NavbarProps) {
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const mobileSearchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const supabase = createClient();

    const fetchUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setUser(session.user);
        const { data } = await supabase.from("profiles").select("*").eq("id", session.user.id).single();
        setProfile(data);

        // --- Redirect Catcher Logic ---
        if (typeof window !== "undefined") {
          const nextUrl = window.localStorage.getItem("next-redirect");
          if (nextUrl) {
            window.localStorage.removeItem("next-redirect");
            router.push(nextUrl);
          }
        }
      } else {
        setUser(null);
        setProfile(null);
      }
    };
    fetchUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          setUser(session.user);
          const { data } = await supabase.from("profiles").select("*").eq("id", session.user.id).single();
          setProfile(data);

          // --- Redirect Catcher Logic (Auth State Change) ---
          if (typeof window !== "undefined") {
            const nextUrl = window.localStorage.getItem("next-redirect");
            if (nextUrl) {
              window.localStorage.removeItem("next-redirect");
              router.push(nextUrl);
            }
          }
        } else {
          setUser(null);
          setProfile(null);
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [router]);

  const loginUrl = pathname ? `/auth/login?next=${pathname}` : `/auth/login`;

  const currentCategorySlug = searchParams.get("category");
  const currentCategory = categories.find(
    (cat) => cat.slug === currentCategorySlug,
  );
  const categoryLabel = currentCategory
    ? currentCategory.name
    : "Tüm Kategoriler";

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/auth/login");
    router.refresh();
  };

  // Close mobile search on scroll with a grace period to prevent instant closing due to layout shifts
  useEffect(() => {
    if (!isMobileSearchOpen) return;

    let isActive = false;
    // 300ms grace period to allow expansion animation without triggering scroll close
    const timer = setTimeout(() => {
      isActive = true;
    }, 300);

    const handleScroll = () => {
      if (isActive) {
        // Prevent closing if the scroll is triggered by the on-screen keyboard
        // bringing the focused input into view.
        if (
          document.activeElement?.tagName === "INPUT" &&
          mobileSearchRef.current?.contains(document.activeElement)
        ) {
          return;
        }

        setIsMobileSearchOpen(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [isMobileSearchOpen]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);
  return (
    <header className="w-full flex flex-col font-sans sticky top-0 z-50 lg:shadow-sm lg:bg-background">
      {/* Main Navbar (Desktop) */}
      <div className="hidden lg:block w-full border-b border-border bg-background">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between gap-4 lg:gap-6">
          <div className="flex items-center gap-6">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 flex-shrink-0 relative z-20 group">
              <div className="relative z-20 bg-background lg:bg-transparent flex-shrink-0 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]">
                <Image src="/yucel_avize_logo.webp" alt="Yücel Avize Logo" width={62} height={62} className="object-contain" style={{ width: "auto", height: "auto" }} priority />
              </div>
              <div className={cn(
                "transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-hidden relative z-10 flex items-center",
                isScrolled ? "max-w-0 opacity-0 -translate-x-12" : "max-w-[250px] opacity-100 translate-x-0"
              )}>
                <span className="text-xl md:text-[22px] tracking-[0.2em] text-primary uppercase whitespace-nowrap">
                  YÜCEL AVİZE
                </span>
              </div>
            </Link>

            {/* Nav Links */}
            <NavigationMenu className="hidden lg:flex">
              <NavigationMenuList>
                {/* Kategoriler Mega Menu */}
                <NavigationMenuItem>
                  <NavigationMenuTrigger className="bg-transparent hover:bg-transparent data-[state=open]:bg-transparent focus:bg-transparent text-muted-foreground hover:text-primary transition-colors text-sm font-medium px-4">
                    Kategoriler
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <div className="w-[600px] p-6">
                      <div className="grid grid-cols-3 gap-4">
                        {categories.slice(0, 6).map((category) => {
                          const catSeo = getCategorySeoImage(category.slug, category.name);
                          return (
                            <Link
                              key={category.id}
                              href={`/kategori/${category.slug}`}
                              className="group block"
                            >
                              <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-muted transition-colors">
                                <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                                  {category.image_url ? (
                                    <Image
                                      src={category.image_url}
                                      overrideSrc={catSeo.path}
                                      alt={catSeo.alt}
                                      fill
                                      priority
                                      className="object-cover group-hover:scale-110 transition-transform duration-500"
                                      sizes="48px"
                                    />
                                  ) : (
                                    <Package className="w-5 h-5 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-muted-foreground" />
                                  )}
                                </div>
                                <div>
                                  <h4 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors line-clamp-1">
                                    {category.name}
                                  </h4>
                                </div>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                      <div className="mt-6 pt-4 border-t border-border flex justify-center">
                        <Link
                          href="/kategori"
                          className="text-sm font-bold text-primary hover:text-primary/80 transition-colors flex items-center gap-1"
                        >
                          Tüm Kategorileri Gör <ChevronDown className="w-4 h-4 -rotate-90" />
                        </Link>
                      </div>
                    </div>
                  </NavigationMenuContent>
                </NavigationMenuItem>

                {/* Koleksiyonlar Mega Menu */}
                <NavigationMenuItem>
                  <NavigationMenuTrigger className="bg-transparent hover:bg-transparent data-[state=open]:bg-transparent focus:bg-transparent text-muted-foreground hover:text-primary transition-colors text-sm font-medium px-4">
                    Koleksiyonlar
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <div className="w-[700px] p-6">
                      <div className="grid grid-cols-2 gap-6">
                        {collections.slice(0, 4).map((collection) => {
                          const colSeo = getCollectionSeoImage(
                            collection.slug,
                            collection.name,
                            collection.description
                          );
                          return (
                            <Link
                              key={collection.id}
                              href={`/collections/${collection.slug}`}
                              className="group relative block rounded-2xl overflow-hidden aspect-[16/9]"
                            >
                              <div className="absolute inset-0 bg-muted">
                                {collection.image_url && (
                                  <Image
                                    src={collection.image_url}
                                    overrideSrc={colSeo.path}
                                    alt={colSeo.alt}
                                    fill
                                    priority
                                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                                    sizes="300px"
                                  />
                                )}
                              </div>
                              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-4">
                                <h4 className="text-white font-bold text-lg leading-tight mb-1">
                                  {collection.name}
                                </h4>
                                {collection.description && (
                                  <p className="text-white/80 text-xs line-clamp-2">
                                    {collection.description}
                                  </p>
                                )}
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                      <div className="mt-6 pt-4 border-t border-border flex justify-center">
                        <Link
                          href="/collections"
                          className="text-sm font-bold text-primary hover:text-primary/80 transition-colors flex items-center gap-1"
                        >
                          Tüm Koleksiyonları Keşfet <ChevronDown className="w-4 h-4 -rotate-90" />
                        </Link>
                      </div>
                    </div>
                  </NavigationMenuContent>
                </NavigationMenuItem>

                {/* Özel Tasarım & Proje */}
                <NavigationMenuItem>
                  <Link
                    href="/ozel-tasarim-avize"
                    className={cn(
                      "inline-flex items-center justify-center text-sm font-medium px-4 py-2 transition-colors whitespace-nowrap",
                      pathname?.startsWith("/ozel-tasarim-avize")
                        ? "text-primary font-semibold"
                        : "text-muted-foreground hover:text-primary"
                    )}
                  >
                    Özel Tasarım
                  </Link>
                </NavigationMenuItem>

                {/* Blog */}
                <NavigationMenuItem>
                  <Link
                    href="/blog"
                    className={cn(
                      "inline-flex items-center justify-center text-sm font-medium px-4 py-2 transition-colors",
                      pathname?.startsWith("/blog")
                        ? "text-primary font-semibold"
                        : "text-muted-foreground hover:text-primary"
                    )}
                  >
                    Blog
                  </Link>
                </NavigationMenuItem>
              </NavigationMenuList>
            </NavigationMenu>
          </div>
          <SearchBar variant="desktop" />
          {/* Right Actions */}{" "}
          <div className="flex items-center gap-3 md:gap-5 lg:gap-7">
            {" "}
            {/* Wishlist */}{" "}
            <Link
              href="/account/favorites"
              className="hidden sm:flex relative text-muted-foreground hover:text-primary transition-colors flex-col items-center gap-1 group"
            >
              {" "}
              <div className="relative">
                {" "}
                <Heart className="w-6 h-6 group-hover:fill-primary/20" />{" "}
              </div>{" "}
            </Link>{" "}
            {/* Profile Dropdown */}{" "}
            {user ? (
              <DropdownMenu>
                {" "}
                <DropdownMenuTrigger
                  nativeButton={false}
                  render={
                    <div className="flex items-center gap-2 sm:gap-3 cursor-pointer group outline-none">
                      {" "}
                      <UserAvatar
                        user={user}
                        profile={profile}
                        className="w-8 h-8 sm:w-9 sm:h-9 border border-primary/20"
                        fallbackClassName="bg-primary/10 text-primary font-bold text-sm"
                      />{" "}
                      <div className="hidden lg:flex flex-col text-sm text-left">
                        {" "}
                        <span className="text-muted-foreground text-xs font-medium">
                          Hoş geldin,
                        </span>{" "}
                        <span className="font-bold text-foreground group-hover:text-primary transition-colors flex items-center gap-1">
                          {profile?.full_name?.split(" ")[0] ||
                            user.email?.split("@")[0] ||
                            "Hesabım"}
                          <ChevronDown className="w-3 h-3 ml-1 text-muted-foreground group-hover:text-primary" />
                        </span>
                      </div>{" "}
                    </div>
                  }
                />{" "}
                <DropdownMenuContent className="w-56 mt-2 rounded-2xl border-border shadow-xl shadow-gray-200/50 p-2">
                  {" "}
                  <div className="flex flex-col space-y-1 p-2 border-b border-gray-50 mb-2">
                    {" "}
                    <p className="text-sm font-bold leading-none text-foreground">
                      {profile?.full_name || user.email?.split("@")[0]}
                    </p>{" "}
                    <p className="text-xs leading-none text-muted-foreground mt-2">
                      {user.email}
                    </p>{" "}
                  </div>{" "}
                  <Link href="/account">
                    {" "}
                    <DropdownMenuItem className="cursor-pointer rounded-xl py-2.5 hover:bg-muted">
                      {" "}
                      <Package className="mr-2 h-4 w-4 text-muted-foreground" />{" "}
                      <span className="font-medium text-muted-foreground">
                        Siparişlerim
                      </span>{" "}
                    </DropdownMenuItem>{" "}
                  </Link>{" "}
                  <Link href="/account/favorites">
                    {" "}
                    <DropdownMenuItem className="cursor-pointer rounded-xl py-2.5 hover:bg-muted">
                      {" "}
                      <Heart className="mr-2 h-4 w-4 text-muted-foreground" />{" "}
                      <span className="font-medium text-muted-foreground">
                        Favorilerim
                      </span>{" "}
                    </DropdownMenuItem>{" "}
                  </Link>{" "}
                  <Link href="/account/addresses">
                    {" "}
                    <DropdownMenuItem className="cursor-pointer rounded-xl py-2.5 hover:bg-muted">
                      {" "}
                      <MapPinIcon className="mr-2 h-4 w-4 text-muted-foreground" />{" "}
                      <span className="font-medium text-muted-foreground">
                        Adreslerim
                      </span>{" "}
                    </DropdownMenuItem>{" "}
                  </Link>{" "}
                  <Link href="/account/settings">
                    {" "}
                    <DropdownMenuItem className="cursor-pointer rounded-xl py-2.5 hover:bg-muted">
                      {" "}
                      <Settings className="mr-2 h-4 w-4 text-muted-foreground" />{" "}
                      <span className="font-medium text-muted-foreground">
                        Hesap Ayarları
                      </span>{" "}
                    </DropdownMenuItem>{" "}
                  </Link>{" "}
                  <DropdownMenuSeparator className="my-2 bg-muted" />{" "}
                  <button onClick={handleLogout} className="w-full">
                    {" "}
                    <DropdownMenuItem className="cursor-pointer rounded-xl py-2.5 text-destructive hover:bg-destructive/10 hover:text-destructive">
                      {" "}
                      <LogOut className="mr-2 h-4 w-4" />{" "}
                      <span className="font-medium">Çıkış Yap</span>{" "}
                    </DropdownMenuItem>{" "}
                  </button>{" "}
                </DropdownMenuContent>{" "}
              </DropdownMenu>
            ) : (
              <Link
                href={loginUrl}
                className="flex items-center gap-2 sm:gap-3 cursor-pointer group"
              >
                {" "}
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-muted border border-border flex items-center justify-center overflow-hidden group-hover:bg-primary/10 group-hover:border-primary/20 transition-colors">
                  {" "}
                  <User className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground group-hover:text-primary transition-colors" />{" "}
                </div>{" "}
                <div className="hidden lg:flex flex-col">
                  {" "}
                  <span className="text-[11px] text-muted-foreground font-medium">
                    Hesabınız yok mu?
                  </span>{" "}
                  <div className="flex items-center gap-1 text-sm font-semibold text-muted-foreground group-hover:text-primary transition-colors">
                    {" "}
                    Giriş Yap <ChevronDown className="w-3.5 h-3.5" />{" "}
                  </div>{" "}
                </div>{" "}
              </Link>
            )}{" "}
            {/* Cart */}{" "}
            <div className="flex items-center">
              {" "}
              <CartIcon />{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </div>
      {/* Mobile Header (App-like) */}
      <div className="lg:hidden flex flex-col w-full bg-primary text-primary-foreground rounded-b-[24px] pt-3 pb-3 px-4 shadow-md relative z-20 transition-all duration-300">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 flex-shrink-0 relative z-20 group">
            <div className="relative z-20 flex-shrink-0 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]">
              <Image src="/yucel_avize_logo_white.webp" alt="Yücel Avize Logo" width={62} height={62} className="object-contain" style={{ width: "auto", height: "auto" }} priority />
            </div>
            <div className={cn(
              "transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-hidden relative z-10 flex items-center",
              isScrolled ? "max-w-0 opacity-0 -translate-x-8" : "max-w-[250px] opacity-100 translate-x-0"
            )}>
              <span className="text-xl md:text-[22px] tracking-[0.2em] text-white uppercase whitespace-nowrap">
                YÜCEL AVİZE
              </span>
            </div>
          </Link>

          {/* Actions (Search Toggle, Cart) */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => {
                setIsMobileSearchOpen(!isMobileSearchOpen);
              }}
              className="relative w-9 h-9 rounded-full bg-primary-foreground/10 flex items-center justify-center transition-colors hover:bg-primary-foreground/20 text-primary-foreground"
              aria-label="Arama"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>
            <CartIcon
              className="relative w-9 h-9 rounded-full bg-primary-foreground/10 flex items-center justify-center transition-colors hover:bg-primary-foreground/20 text-primary-foreground hover:text-primary-foreground"
              iconClassName="w-[18px] h-[18px]"
              badgeClassName="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-[10px] font-bold text-white flex items-center justify-center border border-primary"
              hideDrawer={true}
            />
          </div>
        </div>

        <div ref={mobileSearchRef}>
          <SearchBar
            variant="mobile"
            isMobileOpen={isMobileSearchOpen}
            onMobileClose={() => setIsMobileSearchOpen(false)}
          />
        </div>
      </div>
    </header>
  );
}
