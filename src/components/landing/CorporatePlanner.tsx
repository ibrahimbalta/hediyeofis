"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Calculator, CheckCircle2, Clock, Sparkles, Users, Wallet } from "lucide-react";

const THEMES = [
  { id: "yilbasi", label: "Yılbaşı Hediyeleşmesi", desc: "Tüm şirket için yılın en heyecanlı geleneği" },
  { id: "yildonumu", label: "Şirket Yıldönümü", desc: "Departmanlar arası bağı güçlendiren sürprizler" },
  { id: "hosgeldin", label: "Ekip Motivasyon Günü", desc: "Hibrit ve uzaktan çalışan takımlar için sıcaklık" },
] as const;

export function CorporatePlanner({ ctaHref }: { ctaHref: string }) {
  const [employees, setEmployees] = useState(75);
  const [budget, setBudget] = useState(500);
  const [theme, setTheme] = useState<(typeof THEMES)[number]["id"]>("yilbasi");

  // Realistic HR operational time saved vs manual Excel/paper/email coordination
  const manualHours = Math.max(2, Math.round((employees * 9) / 60));
  const totalBudget = employees * budget;

  return (
    <div className="rounded-3xl border border-gold/40 bg-surface p-6 sm:p-10 shadow-[0_16px_50px_rgba(84,19,41,0.08)]">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
        {/* Left Controls */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-soft px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary-deep border border-gold/50">
              <Calculator className="h-3.5 w-3.5 text-gold-dark" />
              Kurumsal Etkinlik Planlayıcı
            </span>
            <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-primary-deep">
              Şirketiniz için ne kadar zaman kazanırsınız?
            </h2>
            <p className="text-sm text-muted">
              Ekip büyüklüğünüzü ve kişi başı bütçenizi seçin; Hediye Ofis&apos;in İK
              operasyonunuzu nasıl 3 dakikaya indirdiğini görün.
            </p>
          </div>

          {/* Concept Selector */}
          <div className="grid gap-2.5 sm:grid-cols-3">
            {THEMES.map((t) => {
              const active = theme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTheme(t.id)}
                  className={`rounded-xl p-3 text-left border transition-all cursor-pointer ${
                    active
                      ? "bg-primary text-white border-primary shadow-sm"
                      : "bg-background text-foreground border-border hover:border-border-strong"
                  }`}
                >
                  <div className="text-xs font-bold">{t.label}</div>
                  <div
                    className={`text-[11px] mt-0.5 leading-snug ${
                      active ? "text-white/80" : "text-muted"
                    }`}
                  >
                    {t.desc}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Sliders */}
          <div className="space-y-5 pt-1">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-foreground flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-primary" />
                  Çalışan Sayısı
                </span>
                <span className="rounded-lg bg-primary/10 px-3 py-1 text-sm font-bold text-primary tabular-nums">
                  {employees} çalışan
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={1000}
                step={5}
                value={employees}
                onChange={(e) => setEmployees(Number(e.target.value))}
                aria-label="Çalışan Sayısı"
                className="w-full accent-primary cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-muted tabular-nums">
                <span>10 kişi</span>
                <span>250 kişi</span>
                <span>500 kişi</span>
                <span>1.000 kişi</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-foreground flex items-center gap-1.5">
                  <Wallet className="h-4 w-4 text-gold-dark" />
                  Kişi Başı Ortalama Bütçe
                </span>
                <span className="rounded-lg bg-gold-soft px-3 py-1 text-sm font-bold text-primary-deep border border-gold/40 tabular-nums">
                  {budget.toLocaleString("tr-TR")} TL
                </span>
              </div>
              <input
                type="range"
                min={250}
                max={2500}
                step={50}
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                aria-label="Kişi Başı Ortalama Bütçe"
                className="w-full accent-primary cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-muted tabular-nums">
                <span>250 TL</span>
                <span>1.000 TL</span>
                <span>2.500 TL</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Live Output Panel */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl bg-gradient-to-br from-[#2B0815] via-primary-deep to-primary p-6 sm:p-7 text-white space-y-5 shadow-xl border border-gold/30">
            <div className="flex items-center justify-between border-b border-white/12 pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-gold">
                Tahmini Etkinlik Özeti
              </span>
              <Sparkles className="h-4 w-4 text-gold" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-white/8 border border-white/10 p-3.5">
                <div className="text-[11px] text-white/70">Manuel İK Süresi</div>
                <div className="text-xl font-bold text-white/60 line-through tabular-nums mt-0.5">
                  ~{manualHours} saat
                </div>
              </div>
              <div className="rounded-xl bg-gold/18 border border-gold/40 p-3.5">
                <div className="text-[11px] text-gold">Hediye Ofis ile</div>
                <div className="text-xl font-bold text-white flex items-center gap-1.5 mt-0.5">
                  <Clock className="h-4 w-4 text-gold" />3 dakika
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-white/6 border border-white/10 p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-white/75">Toplam Hediye Hacmi:</span>
                <strong className="text-gold tabular-nums">
                  {totalBudget.toLocaleString("tr-TR")} TL
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-white/75">Kendine Eşleşme Riski:</span>
                <strong className="text-emerald-300">%0 (Matematiksel Garanti)</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-white/75">Yönetici Gizlilik Koruma:</span>
                <strong className="text-white">Aktif (Zero-Knowledge)</strong>
              </div>
            </div>

            <ul className="space-y-2 text-xs text-white/85">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-gold shrink-0" />
                {employees} çalışan için tek tıkla kriptografik çekiliş
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-gold shrink-0" />
                Otomatik e-posta & uygulama içi zarf bildirimi
              </li>
            </ul>

            <Link
              href={ctaHref}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gold px-5 py-3 text-sm font-bold text-primary-deep hover:bg-[#e1c47d] transition-colors shadow-lg"
            >
              Bu Planla Hemen Başla
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
