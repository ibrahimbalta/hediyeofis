import { redirect } from "next/navigation";
import { Building2, CalendarDays, ShieldCheck, Users } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PlanSelector } from "@/components/admin/PlanSelector";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/page-auth";
import { isSystemAdmin } from "@/lib/session";
import { formatDateTimeTR } from "@/lib/format";

export default async function SystemAdminPage() {
  const { user, company, unreadNotifications } = await requirePageUser();

  if (!isSystemAdmin(user.role)) {
    redirect("/panel");
  }

  const [totalUsers, totalCompanies, totalEvents, drawnEvents, companies, auditLogs] =
    await Promise.all([
      prisma.user.count(),
      prisma.company.count(),
      prisma.event.count(),
      prisma.event.count({ where: { status: { in: ["DRAWN", "COMPLETED"] } } }),
      prisma.company.findMany({
        include: {
          _count: { select: { memberships: true, events: true } },
          subscription: { select: { plan: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 25,
      }),
      prisma.auditLog.findMany({
        include: {
          actor: { select: { name: true, email: true } },
          company: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 40,
      }),
    ]);

  return (
    <AppShell
      user={user}
      company={company}
      unreadNotifications={unreadNotifications}
    >
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-bordo text-white">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-altin-dark">
              Platform Yönetimi
            </p>
            <h1 className="text-2xl font-bold text-bordo-dark">
              Hediye Ofis Sistem Yönetimi
            </h1>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card-surface rounded-2xl p-5">
            <div className="text-xs text-bordo-dark/65 flex items-center gap-1.5">
              <Building2 className="h-4 w-4 text-bordo" /> Toplam Şirket
            </div>
            <div className="text-3xl font-bold text-bordo-dark mt-1">{totalCompanies}</div>
          </div>
          <div className="card-surface rounded-2xl p-5">
            <div className="text-xs text-bordo-dark/65 flex items-center gap-1.5">
              <Users className="h-4 w-4 text-bordo" /> Toplam Kullanıcı
            </div>
            <div className="text-3xl font-bold text-bordo-dark mt-1">{totalUsers}</div>
          </div>
          <div className="card-surface rounded-2xl p-5">
            <div className="text-xs text-bordo-dark/65 flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4 text-kirmizi" /> Toplam Etkinlik
            </div>
            <div className="text-3xl font-bold text-bordo-dark mt-1">{totalEvents}</div>
          </div>
          <div className="card-surface rounded-2xl p-5">
            <div className="text-xs text-bordo-dark/65">Tamamlanan Çekiliş</div>
            <div className="text-3xl font-bold text-bordo-dark mt-1">{drawnEvents}</div>
          </div>
        </div>

        {/* Companies Table */}
        <div className="card-surface rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-bordo-dark">Kayıtlı Şirketler</h2>
          <div className="divide-y divide-krem-border">
            {companies.map((c) => (
              <div key={c.id} className="py-3 flex items-center justify-between text-sm">
                <div>
                  <p className="font-semibold text-bordo-dark">{c.name}</p>
                  <p className="text-xs text-bordo-dark/65">
                    {c.industry || "Sektör belirtilmedi"} · {c.slug}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-xs text-bordo-dark/75">
                    {c._count.memberships} üye · {c._count.events} etkinlik
                  </div>
                  <PlanSelector
                    companyId={c.id}
                    initialPlan={c.subscription?.plan ?? "FREE"}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Audit Logs */}
        <div className="card-surface rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-bordo-dark">
            Güvenlik ve İşlem Kayıtları (Audit Log)
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-krem-border text-bordo-dark/65">
                  <th className="py-2 pr-3">Tarih</th>
                  <th className="py-2 pr-3">İşlem</th>
                  <th className="py-2 pr-3">Kullanıcı</th>
                  <th className="py-2 pr-3">Şirket</th>
                  <th className="py-2">IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-krem-border">
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2 pr-3 whitespace-nowrap text-bordo-dark/70">
                      {formatDateTimeTR(log.createdAt)}
                    </td>
                    <td className="py-2 pr-3 font-semibold text-bordo-dark">
                      {log.action}
                    </td>
                    <td className="py-2 pr-3 text-bordo-dark/80">
                      {log.actor?.email ?? "Sistem"}
                    </td>
                    <td className="py-2 pr-3 text-bordo-dark/80">
                      {log.company?.name ?? "—"}
                    </td>
                    <td className="py-2 text-bordo-dark/60">{log.ipAddress ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
