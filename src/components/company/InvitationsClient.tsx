"use client";

import { useEffect, useMemo, useState } from "react";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import { toast } from "sonner";
import {
  ArrowUpDown,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Mail,
  MoreHorizontal,
  Search,
  Shield,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input, Select } from "@/components/ui/input";
import { EmptyState, LoadingState } from "@/components/ui/states";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useI18n } from "@/components/i18n/I18nProvider";
import { formatDateTR } from "@/lib/format";

interface Member {
  membershipId: string;
  userId: string;
  name: string;
  email: string;
  department: string | null;
  jobTitle: string | null;
  role: "ADMIN" | "EMPLOYEE";
  joinedAt: string;
}

interface Invitation {
  id: string;
  email: string;
  role: "ADMIN" | "EMPLOYEE";
  token: string;
  status: string;
  expiresAt: string;
}

export function InvitationsClient({
  companyId,
  currentUserId,
}: {
  companyId: string;
  currentUserId: string;
}) {
  const { locale } = useI18n();
  const ui =
    locale === "tr"
      ? {
          eyebrow: "Ekip Yönetimi",
          title: "Çalışanlar ve Davetler",
          subtitle: "Şirket ekibinizi yönetin, yeni çalışan davet edin ve rolleri düzenleyin.",
          inviteTitle: "Yeni Çalışan Davet Et",
          inviteDesc: "E-posta ile davet gönderin veya özel davet bağlantısını doğrudan ekip arkadaşınızla paylaşın.",
          inviteReady: "Davet bağlantısı hazır! Doğrudan kopyalayıp paylaşabilirsiniz:",
          copied: "Kopyalandı",
          copy: "Kopyala",
          emailPh: "calisan@sirket.com",
          roleEmployee: "Çalışan",
          roleAdmin: "Şirket Yöneticisi",
          sendInvite: "Davet Gönder",
          tabMembers: "Aktif Çalışanlar",
          tabInvites: "Davetler",
          pendingLabel: "bekleyen",
          searchPh: "İsim, e-posta veya departman ara...",
          allRoles: "Tüm Roller",
          adminsOnly: "Yöneticiler",
          employeesOnly: "Çalışanlar",
          colEmployee: "Çalışan",
          colDept: "Departman / Unvan",
          colRole: "Rol",
          colJoined: "Katılım",
          youBadge: "Siz",
          adminBadge: "Yönetici",
          empBadge: "Çalışan",
          makeEmp: "Çalışan Rolüne Al",
          makeAdmin: "Yönetici Yetkisi Ver",
          loadingMembers: "Çalışan listesi yükleniyor...",
          noMembersTitle: "Eşleşen çalışan bulunamadı",
          noMembersDesc: "Arama filtrenizi temizleyin veya yeni çalışan davet edin.",
        }
      : locale === "de"
        ? {
            eyebrow: "Teamverwaltung",
            title: "Mitarbeitende & Einladungen",
            subtitle: "Verwalten Sie Ihr Team, laden Sie neue Kolleg:innen ein und vergeben Sie Rollen.",
            inviteTitle: "Neue Mitarbeitende einladen",
            inviteDesc: "Senden Sie eine E-Mail-Einladung oder teilen Sie den persönlichen Einladungslink.",
            inviteReady: "Einladungslink bereit! Direkt kopieren und teilen:",
            copied: "Kopiert",
            copy: "Kopieren",
            emailPh: "name@firma.de",
            roleEmployee: "Mitarbeitende:r",
            roleAdmin: "Firmen-Admin",
            sendInvite: "Einladung senden",
            tabMembers: "Aktive Mitarbeitende",
            tabInvites: "Einladungen",
            pendingLabel: "offen",
            searchPh: "Name, E-Mail oder Abteilung suchen...",
            allRoles: "Alle Rollen",
            adminsOnly: "Admins",
            employeesOnly: "Mitarbeitende",
            colEmployee: "Mitarbeitende:r",
            colDept: "Abteilung / Position",
            colRole: "Rolle",
            colJoined: "Beigetreten",
            youBadge: "Sie",
            adminBadge: "Admin",
            empBadge: "Mitglied",
            makeEmp: "Zu Mitglied ändern",
            makeAdmin: "Admin-Rechte geben",
            loadingMembers: "Teamliste wird geladen...",
            noMembersTitle: "Keine passenden Mitarbeitenden",
            noMembersDesc: "Setzen Sie den Filter zurück oder laden Sie neue Teammitglieder ein.",
          }
        : {
            eyebrow: "Team Management",
            title: "Employees & Invites",
            subtitle: "Manage your company team, invite new colleagues, and assign roles.",
            inviteTitle: "Invite New Employee",
            inviteDesc: "Send an email invitation or share a private invite link directly with your teammate.",
            inviteReady: "Invite link ready! Copy and share directly:",
            copied: "Copied",
            copy: "Copy",
            emailPh: "teammate@company.com",
            roleEmployee: "Employee",
            roleAdmin: "Company Admin",
            sendInvite: "Send Invite",
            tabMembers: "Active Employees",
            tabInvites: "Invitations",
            pendingLabel: "pending",
            searchPh: "Search name, email, or department...",
            allRoles: "All Roles",
            adminsOnly: "Admins",
            employeesOnly: "Employees",
            colEmployee: "Employee",
            colDept: "Department / Title",
            colRole: "Role",
            colJoined: "Joined",
            youBadge: "You",
            adminBadge: "Admin",
            empBadge: "Employee",
            makeEmp: "Change to Employee",
            makeAdmin: "Grant Admin Access",
            loadingMembers: "Loading employee list...",
            noMembersTitle: "No matching employees found",
            noMembersDesc: "Clear your search filter or invite new teammates.",
          };
  const [members, setMembers] = useState<Member[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"EMPLOYEE" | "ADMIN">("EMPLOYEE");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [lastInviteUrl, setLastInviteUrl] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Table state
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | "ADMIN" | "EMPLOYEE">("ALL");
  const [sorting, setSorting] = useState<SortingState>([]);

  async function fetchData() {
    try {
      const [mRes, iRes] = await Promise.all([
        fetch(`/api/companies/${companyId}/members`),
        fetch(`/api/companies/${companyId}/invitations`),
      ]);
      if (mRes.ok) {
        const d = await mRes.json();
        setMembers(d.members || []);
      }
      if (iRes.ok) {
        const d = await iRes.json();
        setInvitations(d.invitations || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [companyId]);

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(`/api/companies/${companyId}/invitations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, role }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Davet gönderilemedi.");
      } else {
        setEmail("");
        setLastInviteUrl(data.inviteUrl);
        toast.success("Davet oluşturuldu ve e-posta gönderildi!");
        await fetchData();
      }
    } catch {
      toast.error("Bağlantı hatası oluştu.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRevoke(invitationId: string) {
    const res = await fetch(
      `/api/companies/${companyId}/invitations?invitationId=${encodeURIComponent(
        invitationId
      )}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      toast.success("Davet iptal edildi.");
      await fetchData();
    } else {
      toast.error("Davet iptal edilemedi.");
    }
  }

  async function handleRoleToggle(member: Member) {
    const nextRole = member.role === "ADMIN" ? "EMPLOYEE" : "ADMIN";
    const res = await fetch(`/api/companies/${companyId}/members`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetUserId: member.userId, role: nextRole }),
    });
    if (res.ok) {
      toast.success(
        `${member.name} artık ${nextRole === "ADMIN" ? "Şirket Yöneticisi" : "Çalışan"}.`
      );
      await fetchData();
    } else {
      const d = await res.json().catch(() => ({}));
      toast.error(d.error || "Rol güncellenemedi.");
    }
  }

  function copyText(text: string, id: string) {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    toast.success("Davet bağlantısı panoya kopyalandı.");
    setTimeout(() => setCopiedId(null), 2000);
  }

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return members.filter((m) => {
      if (roleFilter !== "ALL" && m.role !== roleFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        (m.department ?? "").toLowerCase().includes(q) ||
        (m.jobTitle ?? "").toLowerCase().includes(q)
      );
    });
  }, [members, searchQuery, roleFilter]);

  const columns = useMemo<ColumnDef<Member>[]>(
    () => [
      {
        accessorKey: "name",
        header: ({ column }) => (
          <button
            type="button"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-foreground cursor-pointer"
          >
            {ui.colEmployee}
            <ArrowUpDown className="h-3.5 w-3.5" />
          </button>
        ),
        cell: ({ row }) => {
          const m = row.original;
          return (
            <div className="flex items-center gap-3">
              <Avatar
                name={m.name}
                size="sm"
                variant={m.role === "ADMIN" ? "burgundy" : "cream"}
              />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">{m.name}</p>
                <p className="text-xs text-muted truncate">{m.email}</p>
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "department",
        header: ui.colDept,
        cell: ({ row }) => {
          const m = row.original;
          return (
            <div className="text-xs">
              <p className="font-medium text-foreground">{m.department || "—"}</p>
              {m.jobTitle && <p className="text-muted">{m.jobTitle}</p>}
            </div>
          );
        },
      },
      {
        accessorKey: "role",
        header: ui.colRole,
        cell: ({ row }) =>
          row.original.role === "ADMIN" ? (
            <Badge variant="burgundy">{ui.adminBadge}</Badge>
          ) : (
            <Badge variant="default">{ui.empBadge}</Badge>
          ),
      },
      {
        accessorKey: "joinedAt",
        header: ui.colJoined,
        cell: ({ row }) => (
          <span className="text-xs text-muted">
            {formatDateTR(row.original.joinedAt)}
          </span>
        ),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => {
          const m = row.original;
          if (m.userId === currentUserId) {
            return <Badge variant="gold">{ui.youBadge}</Badge>;
          }
          return (
            <div className="text-right">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label="Actions"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-surface-muted hover:text-foreground cursor-pointer"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => handleRoleToggle(m)}>
                    <Shield className="h-3.5 w-3.5 text-primary" />
                    {m.role === "ADMIN" ? ui.makeEmp : ui.makeAdmin}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        },
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentUserId, locale]
  );

  const table = useReactTable({
    data: filteredMembers,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: { pageSize: 10 },
    },
  });

  const pendingCount = invitations.filter((i) => i.status === "PENDING").length;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-gold-dark">
          {ui.eyebrow}
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-primary-deep">
          {ui.title}
        </h1>
        <p className="text-sm text-muted mt-0.5">{ui.subtitle}</p>
      </div>

      {/* Invite Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="h-4 w-4 text-primary" />
            {ui.inviteTitle}
          </CardTitle>
          <CardDescription>{ui.inviteDesc}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {lastInviteUrl && (
            <div className="rounded-xl border border-success/30 bg-success-soft p-4 space-y-2">
              <p className="text-xs font-semibold text-success">{ui.inviteReady}</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 truncate rounded-lg bg-surface px-3 py-1.5 text-xs text-foreground border border-border">
                  {lastInviteUrl}
                </code>
                <Button
                  type="button"
                  size="sm"
                  variant="primary"
                  onClick={() => copyText(lastInviteUrl, "latest")}
                >
                  {copiedId === "latest" ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copiedId === "latest" ? ui.copied : ui.copy}
                </Button>
              </div>
            </div>
          )}

          <form onSubmit={handleInvite} className="grid gap-3 sm:grid-cols-12">
            <div className="sm:col-span-6">
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={ui.emailPh}
              />
            </div>
            <div className="sm:col-span-3">
              <Select
                value={role}
                onChange={(e) => setRole(e.target.value as "EMPLOYEE" | "ADMIN")}
              >
                <option value="EMPLOYEE">{ui.roleEmployee}</option>
                <option value="ADMIN">{ui.roleAdmin}</option>
              </Select>
            </div>
            <div className="sm:col-span-3">
              <Button
                type="submit"
                loading={submitting}
                className="w-full h-[42px]"
              >
                <Mail className="h-4 w-4" />
                {ui.sendInvite}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Tabs: Active Employees Data Table vs Invitations */}
      <Tabs defaultValue="members">
        <TabsList>
          <TabsTrigger value="members">
            {ui.tabMembers} ({members.length})
          </TabsTrigger>
          <TabsTrigger value="invitations">
            {ui.tabInvites} ({invitations.length}
            {pendingCount > 0 ? ` · ${pendingCount} ${ui.pendingLabel}` : ""})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="members">
          <Card>
            <CardHeader className="pb-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="relative flex-1 max-w-sm">
                  <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={ui.searchPh}
                    className="pl-9"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Select
                    value={roleFilter}
                    onChange={(e) =>
                      setRoleFilter(e.target.value as "ALL" | "ADMIN" | "EMPLOYEE")
                    }
                    className="w-40"
                  >
                    <option value="ALL">{ui.allRoles}</option>
                    <option value="ADMIN">{ui.adminsOnly}</option>
                    <option value="EMPLOYEE">{ui.employeesOnly}</option>
                  </Select>
                </div>
              </div>
            </CardHeader>

            <CardContent>
              {loading ? (
                <LoadingState message={ui.loadingMembers} />
              ) : filteredMembers.length === 0 ? (
                <EmptyState
                  icon={<Users className="h-5 w-5" />}
                  title={ui.noMembersTitle}
                  description={ui.noMembersDesc}
                />
              ) : (
                <>
                  {/* Desktop Data Table */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        {table.getHeaderGroups().map((hg) => (
                          <tr key={hg.id} className="border-b border-border">
                            {hg.headers.map((header) => (
                              <th
                                key={header.id}
                                className="py-3 px-3 text-xs font-semibold text-muted"
                              >
                                {header.isPlaceholder
                                  ? null
                                  : flexRender(
                                      header.column.columnDef.header,
                                      header.getContext()
                                    )}
                              </th>
                            ))}
                          </tr>
                        ))}
                      </thead>
                      <tbody className="divide-y divide-border">
                        {table.getRowModel().rows.map((row) => (
                          <tr
                            key={row.id}
                            className="hover:bg-background/70 transition-colors"
                          >
                            {row.getVisibleCells().map((cell) => (
                              <td key={cell.id} className="py-3.5 px-3">
                                {flexRender(
                                  cell.column.columnDef.cell,
                                  cell.getContext()
                                )}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Card List (Zero Horizontal Overflow) */}
                  <div className="grid gap-3 md:hidden">
                    {table.getRowModel().rows.map((row) => {
                      const m = row.original;
                      return (
                        <div
                          key={m.membershipId}
                          className="rounded-xl border border-border bg-background/60 p-4 space-y-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-3 min-w-0">
                              <Avatar
                                name={m.name}
                                size="sm"
                                variant={m.role === "ADMIN" ? "burgundy" : "cream"}
                              />
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-foreground truncate">
                                  {m.name}
                                </p>
                                <p className="text-xs text-muted truncate">{m.email}</p>
                              </div>
                            </div>
                            <Badge variant={m.role === "ADMIN" ? "burgundy" : "default"}>
                              {m.role === "ADMIN" ? "Yönetici" : "Çalışan"}
                            </Badge>
                          </div>
                          {(m.department || m.jobTitle) && (
                            <p className="text-xs text-muted">
                              {[m.department, m.jobTitle].filter(Boolean).join(" · ")}
                            </p>
                          )}
                          {m.userId !== currentUserId && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleRoleToggle(m)}
                              className="w-full"
                            >
                              <Shield className="h-3.5 w-3.5" />
                              {m.role === "ADMIN" ? "Çalışan Yap" : "Yönetici Yap"}
                            </Button>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Pagination */}
                  {table.getPageCount() > 1 && (
                    <div className="flex items-center justify-between pt-4 mt-4 border-t border-border text-xs text-muted">
                      <span className="tabular-nums">
                        Sayfa {table.getState().pagination.pageIndex + 1} /{" "}
                        {table.getPageCount()} ({filteredMembers.length} kayıt)
                      </span>
                      <div className="flex items-center gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={!table.getCanPreviousPage()}
                          onClick={() => table.previousPage()}
                        >
                          <ChevronLeft className="h-4 w-4" />
                          Önceki
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={!table.getCanNextPage()}
                          onClick={() => table.nextPage()}
                        >
                          Sonraki
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="invitations">
          <Card>
            <CardContent className="pt-5">
              {invitations.length === 0 ? (
                <EmptyState
                  icon={<Mail className="h-5 w-5" />}
                  title="Henüz gönderilmiş davet yok"
                  description="Yukarıdaki formdan e-posta adresi girerek ilk davetinizi oluşturabilirsiniz."
                />
              ) : (
                <div className="divide-y divide-border">
                  {invitations.map((inv) => {
                    const link =
                      typeof window !== "undefined"
                        ? `${window.location.origin}/davet/${inv.token}`
                        : `/davet/${inv.token}`;
                    return (
                      <div
                        key={inv.id}
                        className="py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                      >
                        <div className="space-y-0.5">
                          <p className="text-sm font-semibold text-foreground">{inv.email}</p>
                          <div className="flex items-center gap-2 text-xs text-muted">
                            <span>{inv.role === "ADMIN" ? "Yönetici" : "Çalışan"}</span>
                            <span>·</span>
                            <Badge
                              variant={
                                inv.status === "ACCEPTED"
                                  ? "success"
                                  : inv.status === "PENDING"
                                    ? "warning"
                                    : "default"
                              }
                            >
                              {inv.status === "ACCEPTED"
                                ? "Kabul Edildi"
                                : inv.status === "PENDING"
                                  ? "Bekliyor"
                                  : inv.status}
                            </Badge>
                          </div>
                        </div>

                        {inv.status === "PENDING" && (
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => copyText(link, inv.id)}
                            >
                              {copiedId === inv.id ? (
                                <Check className="h-3.5 w-3.5 text-success" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                              Bağlantı
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => handleRevoke(inv.id)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              İptal Et
                            </Button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
