"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";
import type { MembershipRole } from "@prisma/client";
import {
  ArrowRight,
  Bell,
  BookOpen,
  Building2,
  CalendarDays,
  ChevronDown,
  CreditCard,
  Gift,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  User,
  Users,
  X,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";
import { useI18n } from "@/components/i18n/I18nProvider";
import { Avatar } from "@/components/ui/avatar";
import { Breadcrumb, type BreadcrumbItem } from "@/components/ui/breadcrumb";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { ROLE_LABELS, type Permission } from "@/modules/rbac/permissions";

interface AppShellProps {
  user: {
    name: string;
    email: string;
    role: string;
  };
  company?: {
    id: string;
    name: string;
    role: MembershipRole;
    logoUrl?: string | null;
    isManager?: boolean;
    permissions?: Permission[];
  } | null;
  unreadNotifications?: number;
  pageTitle?: string;
  breadcrumbs?: BreadcrumbItem[];
  children: React.ReactNode;
}

export function AppShell({
  user,
  company,
  unreadNotifications = 0,
  pageTitle,
  breadcrumbs,
  children,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { locale, t } = useI18n();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const searchLabels =
    locale === "tr"
      ? {
          trigger: "Hızlı ara...",
          title: "Hızlı Gezinme",
          placeholder: "Sayfa veya işlem ara...",
          empty: "Eşleşen sayfa bulunamadı.",
        }
      : locale === "de"
        ? {
            trigger: "Schnellsuche...",
            title: "Schnellnavigation",
            placeholder: "Seite oder Aktion suchen...",
            empty: "Keine passenden Seiten gefunden.",
          }
        : {
            trigger: "Quick search...",
            title: "Quick Navigation",
            placeholder: "Search pages or actions...",
            empty: "No matching pages found.",
          };

  const perms = new Set<Permission>(company?.permissions ?? []);
  const isManager = Boolean(company?.isManager || perms.size > 0);

  const localizedRouteTitles: Array<{ match: string; title: string }> = [
    { match: "/yonetici", title: t.nav.overview },
    { match: "/panel", title: t.nav.employeePanel },
    { match: "/etkinlikler/yeni", title: t.nav.createEvent },
    { match: "/etkinlikler", title: t.nav.eventCenter },
    { match: "/davetler", title: t.nav.employeesInvites },
    { match: "/sirket-ayarlari", title: t.nav.companySettings },
    { match: "/abonelik", title: t.nav.subscription },
    { match: "/bildirimler", title: t.nav.notifications },
    { match: "/gecmis", title: t.nav.eventHistory },
    { match: "/profil", title: t.nav.profile },
    { match: "/sistem-yonetimi", title: t.nav.superAdmin },
  ];

  const resolvedTitle =
    pageTitle ??
    localizedRouteTitles.find((r) => pathname.startsWith(r.match))?.title ??
    "Surprillo";

  const primaryNav = [
    ...(isManager
      ? [{ href: "/yonetici", label: t.nav.overview, icon: LayoutDashboard }]
      : []),
    { href: "/panel", label: t.nav.employeePanel, icon: Gift },
    { href: "/etkinlikler", label: t.nav.eventCenter, icon: CalendarDays },
    ...(perms.has("events.manage")
      ? [{ href: "/etkinlikler/yeni", label: t.nav.createEvent, icon: Plus }]
      : []),
    ...(perms.has("members.manage")
      ? [{ href: "/davetler", label: t.nav.employeesInvites, icon: Users }]
      : []),
    { href: "/gecmis", label: t.nav.eventHistory, icon: History },
    {
      href: "/bildirimler",
      label: t.nav.notifications,
      icon: Bell,
      badge: unreadNotifications,
    },
  ];

  const guideLabel =
    locale === "tr"
      ? "Kullanım Kılavuzu"
      : locale === "de"
        ? "Benutzerhandbuch"
        : "User Guide";

  const secondaryNav = [
    ...(perms.has("company.manage") || perms.has("departments.manage")
      ? [{ href: "/sirket-ayarlari", label: t.nav.companySettings, icon: Settings }]
      : []),
    ...(perms.has("billing.manage")
      ? [{ href: "/abonelik", label: t.nav.subscription, icon: CreditCard }]
      : []),
    { href: "/profil", label: t.nav.profile, icon: User },
    { href: "/kilavuz", label: guideLabel, icon: BookOpen },
  ];

  const allNavItems = useMemo(
    () => [...primaryNav, ...secondaryNav],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isManager, unreadNotifications, t, company?.role]
  );

  const filteredNavItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allNavItems;
    return allNavItems.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.href.toLowerCase().includes(q)
    );
  }, [allNavItems, searchQuery]);

  const mobileTabs = [
    { href: isManager ? "/yonetici" : "/panel", label: t.nav.mobilePanel, icon: Gift },
    { href: "/etkinlikler", label: t.nav.mobileEvents, icon: CalendarDays },
    {
      href: "/bildirimler",
      label: t.nav.mobileNotif,
      icon: Bell,
      badge: unreadNotifications,
    },
    { href: "/profil", label: t.nav.mobileProfile, icon: User },
  ];

  const renderNavLinks = (onNavigate?: () => void) => (
    <div className="sidebar-scroll flex flex-col flex-1 justify-between py-4 px-3 gap-6 overflow-y-auto">
      <div className="space-y-5">
        {company && (
          <div className="rounded-xl border border-border/90 bg-background/70 px-3 py-2.5 transition-colors hover:border-border-strong">
            <div className="flex items-center gap-2.5">
              {company.logoUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={company.logoUrl}
                  alt={company.name}
                  className="h-7 w-7 shrink-0 rounded-lg object-cover border border-border"
                />
              ) : (
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Building2 className="h-4 w-4" />
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-foreground">
                  {company.name}
                </p>
                <p className="text-[10px] font-medium text-muted">
                  {t.nav.roles[company.role] ?? ROLE_LABELS[company.role] ?? company.role}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-0.5">
          <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted/75">
            {t.nav.menu}
          </p>
          {primaryNav.map((item) => {
            const active =
              pathname === item.href ||
              (item.href === "/etkinlikler" &&
                pathname.startsWith("/etkinlikler/") &&
                !pathname.startsWith("/etkinlikler/yeni"));
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "group relative flex items-center justify-between rounded-xl px-3 py-2 text-[13.5px] transition-all duration-150",
                  active
                    ? "bg-primary/[0.09] text-primary-deep font-semibold ring-1 ring-primary/15 before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[3px] before:rounded-full before:bg-primary"
                    : "font-medium text-foreground/75 hover:bg-surface-muted/80 hover:text-foreground"
                )}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0 transition-colors",
                      active ? "text-primary" : "text-muted group-hover:text-foreground"
                    )}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge && item.badge > 0 ? (
                  <span
                    className={cn(
                      "ml-2 flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold tabular-nums",
                      active ? "bg-primary text-white" : "bg-accent text-white"
                    )}
                  >
                    {item.badge > 9 ? "9+" : item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </div>

        <div className="space-y-0.5">
          <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted/75">
            {t.nav.management}
          </p>
          {secondaryNav.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "group relative flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13.5px] transition-all duration-150",
                  active
                    ? "bg-primary/[0.09] text-primary-deep font-semibold ring-1 ring-primary/15 before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[3px] before:rounded-full before:bg-primary"
                    : "font-medium text-foreground/75 hover:bg-surface-muted/80 hover:text-foreground"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0 transition-colors",
                    active ? "text-primary" : "text-muted group-hover:text-foreground"
                  )}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="border-t border-border/80 pt-3 space-y-3">
        <div className="flex justify-center sm:hidden">
          <LanguageSwitcher variant="light" />
        </div>
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/" })}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-muted hover:bg-error-soft hover:text-error transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          {t.nav.logout}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-background flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:flex lg:w-[252px] lg:shrink-0 lg:flex-col border-r border-border bg-surface sticky top-0 h-screen print:hidden">
        <div className="flex h-16 items-center px-5 border-b border-border">
          <Link href={isManager ? "/yonetici" : "/panel"}>
            <Logo size="sm" />
          </Link>
        </div>
        {renderNavLinks()}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-black/65 backdrop-blur-xs lg:hidden"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="fixed inset-y-0 left-0 z-50 flex w-[276px] flex-col bg-white border-r border-border shadow-2xl lg:hidden"
            >
              <div className="flex h-16 items-center justify-between px-4 border-b border-border">
                <Link
                  href={isManager ? "/yonetici" : "/panel"}
                  onClick={() => setMobileOpen(false)}
                >
                  <Logo size="sm" />
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Menüyü kapat"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-muted hover:bg-surface-muted hover:text-foreground transition-colors cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {renderNavLinks(() => setMobileOpen(false))}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Right Column */}
      <div className="flex flex-1 flex-col min-w-0 max-w-full">
        <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-2 sm:gap-4 border-b border-border bg-surface/95 backdrop-blur-md px-3 sm:px-6 lg:px-8 pt-[env(safe-area-inset-top)] print:hidden">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Menüyü aç"
              className="inline-flex lg:hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary text-white shadow-xs active:scale-95 transition-transform cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0 flex-1">
              {breadcrumbs && breadcrumbs.length > 0 ? (
                <>
                  <span className="block sm:hidden text-sm font-bold text-foreground truncate">
                    {resolvedTitle}
                  </span>
                  <div className="hidden sm:block">
                    <Breadcrumb items={breadcrumbs} />
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-sm sm:text-base font-bold text-foreground truncate">
                    {resolvedTitle}
                  </span>
                  {company && (
                    <span className="hidden md:inline-flex items-center gap-1 rounded-full bg-background px-2.5 py-0.5 text-[11px] font-medium text-muted border border-border">
                      <CalendarDays className="h-3 w-3 text-gold-dark" />
                      {company.name}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Quick Search / Command Palette Trigger */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={searchLabels.trigger}
              className="hidden md:inline-flex h-9 items-center gap-2 rounded-xl border border-border bg-background/80 px-3 text-xs text-muted hover:border-border-strong hover:text-foreground transition-colors cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" />
              <span>{searchLabels.trigger}</span>
              <kbd className="ml-1 rounded-md border border-border bg-surface px-1.5 py-0.5 text-[10px] font-semibold text-muted">
                ⌘K
              </kbd>
            </button>

            <LanguageSwitcher variant="light" className="hidden sm:inline-flex" />
            <Link
              href="/bildirimler"
              aria-label={t.nav.notifications}
              className="relative inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-xl border border-border bg-background text-foreground/80 hover:bg-surface-muted hover:border-border-strong hover:text-primary transition-colors"
            >
              <Bell className="h-4 w-4" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white tabular-nums">
                  {unreadNotifications > 9 ? "9+" : unreadNotifications}
                </span>
              )}
            </Link>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="inline-flex h-10 sm:h-auto items-center gap-2 rounded-xl border border-border bg-background py-1 pl-1.5 pr-2.5 hover:bg-surface-muted hover:border-border-strong transition-colors cursor-pointer"
                >
                  <Avatar name={user.name} size="sm" variant="burgundy" />
                  <span className="hidden sm:block text-left max-w-[130px]">
                    <span className="block truncate text-xs font-semibold text-foreground leading-tight">
                      {user.name}
                    </span>
                    <span className="block truncate text-[10px] text-muted leading-tight">
                      {user.email}
                    </span>
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuLabel>
                  {user.name}
                  <div className="font-normal text-[10px] text-muted truncate">
                    {user.email}
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/profil" className="w-full">
                    <User className="h-3.5 w-3.5 text-muted" />
                    {t.nav.profile}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/bildirimler" className="w-full">
                    <Bell className="h-3.5 w-3.5 text-muted" />
                    {t.nav.notifications}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="text-error hover:bg-error-soft hover:text-error"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  {t.nav.logout}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl min-w-0 flex-1 px-3 py-4 sm:px-6 lg:px-8 sm:py-8 pb-28 lg:pb-8 overflow-x-clip">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
          >
            {children}
          </motion.div>
        </main>

        {/* Quick Search / Command Palette Modal */}
        <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
          <DialogContent className="max-w-md p-0 overflow-hidden">
            <DialogHeader className="sr-only">
              <DialogTitle>{searchLabels.title}</DialogTitle>
              <DialogDescription>{searchLabels.placeholder}</DialogDescription>
            </DialogHeader>
            <div className="flex items-center gap-2.5 border-b border-border px-4 py-3">
              <Search className="h-4 w-4 text-muted shrink-0" />
              <input
                autoFocus
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && filteredNavItems[0]) {
                    router.push(filteredNavItems[0].href);
                    setSearchOpen(false);
                    setSearchQuery("");
                  }
                }}
                placeholder={searchLabels.placeholder}
                className="w-full bg-transparent text-sm text-foreground placeholder:text-muted focus:outline-none"
              />
            </div>
            <div className="sidebar-scroll max-h-72 overflow-y-auto p-2 space-y-0.5">
              {filteredNavItems.length === 0 ? (
                <p className="py-8 text-center text-xs text-muted">{searchLabels.empty}</p>
              ) : (
                filteredNavItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.href}
                      type="button"
                      onClick={() => {
                        router.push(item.href);
                        setSearchOpen(false);
                        setSearchQuery("");
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-foreground hover:bg-surface-muted transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4 text-primary" />
                        {item.label}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-muted" />
                    </button>
                  );
                })
              )}
            </div>
          </DialogContent>
        </Dialog>

        {/* Native-style Floating Mobile Bottom Tab Bar (symmetrical 5-slot grid) */}
        <nav
          aria-label="Mobil alt menü"
          className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-30 rounded-2xl border border-border bg-surface/98 backdrop-blur-xl shadow-[0_10px_32px_rgba(48,35,42,0.16)] lg:hidden print:hidden"
        >
          <div className="mx-auto grid max-w-lg grid-cols-5 items-center gap-1 px-1.5 py-1.5">
            {mobileTabs.slice(0, 2).map((tab) => {
              const active =
                pathname === tab.href ||
                (tab.href === "/etkinlikler" && pathname.startsWith("/etkinlikler") && !pathname.startsWith("/etkinlikler/yeni"));
              const Icon = tab.icon;
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={cn(
                    "relative flex h-12 w-full flex-col items-center justify-center gap-1 rounded-xl px-1 text-[10px] leading-none font-semibold transition-all active:scale-95",
                    active ? "text-primary bg-primary/10" : "text-muted"
                  )}
                >
                  <Icon className="h-[18px] w-[18px] shrink-0" />
                  <span className="truncate max-w-full">{tab.label}</span>
                </Link>
              );
            })}

            {/* Center Elevated Primary Action */}
            <div className="flex items-center justify-center">
              <Link
                href={perms.has("events.manage") ? "/etkinlikler/yeni" : "/etkinlikler"}
                aria-label={perms.has("events.manage") ? t.nav.createEvent : t.nav.eventCenter}
                className="-mt-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary via-primary-deep to-[#3d0c1e] text-gold shadow-[0_8px_20px_rgba(123,23,56,0.38)] border-2 border-surface active:scale-95 transition-transform"
              >
                {perms.has("events.manage") ? (
                  <Plus className="h-5 w-5" />
                ) : (
                  <Gift className="h-5 w-5" />
                )}
              </Link>
            </div>

            {mobileTabs.slice(2, 3).map((tab) => {
              const active = pathname === tab.href;
              const Icon = tab.icon;
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={cn(
                    "relative flex h-12 w-full flex-col items-center justify-center gap-1 rounded-xl px-1 text-[10px] leading-none font-semibold transition-all active:scale-95",
                    active ? "text-primary bg-primary/10" : "text-muted"
                  )}
                >
                  <Icon className="h-[18px] w-[18px] shrink-0" />
                  <span className="truncate max-w-full">{tab.label}</span>
                  {tab.badge && tab.badge > 0 ? (
                    <span className="absolute top-1 right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[9px] font-bold text-white tabular-nums">
                      {tab.badge > 9 ? "9+" : tab.badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}

            {/* More / Menu Drawer Trigger */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className={cn(
                "relative flex h-12 w-full flex-col items-center justify-center gap-1 rounded-xl px-1 text-[10px] leading-none font-semibold transition-all active:scale-95 cursor-pointer",
                mobileOpen ? "text-primary bg-primary/10" : "text-muted"
              )}
            >
              <Menu className="h-[18px] w-[18px] shrink-0" />
              <span className="truncate max-w-full">{t.nav.menu}</span>
            </button>
          </div>
        </nav>
      </div>
    </div>
  );
}
