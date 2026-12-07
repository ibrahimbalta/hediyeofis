import Link from "next/link";
import { redirect } from "next/navigation";
import { EventStatus, ParticipantStatus } from "@prisma/client";
import { ArrowLeft, CheckCircle2, Clock, Heart, Sparkles } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { CountdownBadge } from "@/components/ui/CountdownBadge";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/page-auth";
import { formatDateTR } from "@/lib/format";

export default async function DrawWaitingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { user, company, unreadNotifications } = await requirePageUser({
    requireCompany: true,
  });

  if (!company) return null;

  const event = await prisma.event.findFirst({
    where: { id, companyId: company.id },
    include: {
      participants: { where: { userId: user.id } },
      wishlists: { where: { userId: user.id } },
      _count: {
        select: {
          participants: { where: { status: ParticipantStatus.JOINED } },
        },
      },
    },
  });

  if (!event) {
    redirect("/panel");
  }

  if (event.status === EventStatus.DRAWN || event.status === EventStatus.COMPLETED) {
    redirect(`/etkinlikler/${event.id}/zarf`);
  }

  const joined = event.participants[0]?.status === ParticipantStatus.JOINED;
  const hasWishlist = event.wishlists.length > 0;

  return (
    <AppShell
      user={user}
      company={company}
      unreadNotifications={unreadNotifications}
    >
      <div className="max-w-xl mx-auto space-y-6">
        <Link
          href={`/etkinlikler/${event.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-bordo hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Etkinliğe Dön
        </Link>

        <div className="gold-ring rounded-3xl bg-white p-8 text-center space-y-6 border border-altin/40">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-bordo/10 text-bordo">
            <Clock className="h-10 w-10" />
          </div>

          <div className="space-y-2">
            <CountdownBadge targetDate={event.drawDate.toISOString()} label="Çekilişe Kalan" />
            <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-bordo-dark">
              {event.title}
            </h1>
            <p className="text-sm text-bordo-dark/75 leading-relaxed">
              Çekiliş henüz başlatılmadı. Şirket yöneticiniz çekilişi tamamladığında
              gizemli zarfınız anında açılmaya hazır olacak!
            </p>
          </div>

          <div className="rounded-2xl bg-krem p-5 border border-krem-border text-left space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-altin-dark">
              Çekiliş Öncesi Hazırlık Listesi
            </p>
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-bordo-dark">
                <CheckCircle2
                  className={`h-4 w-4 ${joined ? "text-emerald-600" : "text-bordo/30"}`}
                />
                Etkinliğe Katılım
              </span>
              <span className="text-xs font-semibold text-bordo-dark/70">
                {joined ? "Tamamlandı" : "Bekliyor"}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-bordo-dark">
                <Heart
                  className={`h-4 w-4 ${hasWishlist ? "text-kirmizi" : "text-bordo/30"}`}
                />
                Hediye Tercihleri
              </span>
              <Link
                href={`/etkinlikler/${event.id}/tercihler`}
                className="text-xs font-semibold text-kirmizi hover:underline"
              >
                {hasWishlist ? "Düzenle" : "Hemen Doldur →"}
              </Link>
            </div>
            <div className="flex items-center justify-between text-xs text-bordo-dark/65 pt-2 border-t border-krem-border">
              <span>Şu an katılan çalışan:</span>
              <strong>{event._count.participants} kişi</strong>
            </div>
            <div className="flex items-center justify-between text-xs text-bordo-dark/65">
              <span>Planlanan çekiliş tarihi:</span>
              <strong>{formatDateTR(event.drawDate)}</strong>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 text-xs text-bordo-dark/60">
            <Sparkles className="h-3.5 w-3.5 text-altin-dark" />
            Çekiliş yapıldığında e-posta ve uygulama içi bildirim alacaksınız.
          </div>
        </div>
      </div>
    </AppShell>
  );
}
