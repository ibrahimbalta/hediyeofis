import {
  Ban,
  BarChart3,
  Bell,
  Building2,
  Heart,
  Lock,
  ShieldCheck,
  Shuffle,
  Sparkles,
} from "lucide-react";

export function BentoShowcase() {
  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {/* Large Feature 1: Zero-Knowledge Cryptographic Engine */}
      <div className="lg:col-span-7 rounded-3xl border border-border bg-surface p-7 sm:p-8 flex flex-col justify-between gap-6 shadow-xs hover:border-gold/60 transition-colors">
        <div className="space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/8 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
            <Shuffle className="h-3.5 w-3.5" />
            Kriptografik Eşleştirme Motoru
          </span>
          <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold text-primary-deep">
            Yöneticiye bile kapalı, kusursuz gizli çekiliş.
          </h3>
          <p className="text-sm text-muted leading-relaxed max-w-xl">
            <code className="rounded bg-surface-muted px-1.5 py-0.5 text-xs text-primary">
              node:crypto
            </code>{" "}
            tabanlı kısıtlı eşleştirme motorumuz; 2 çalışandan 1.000+ çalışana kadar
            kimsenin kendisine çıkmamasını, yasaklı eşleşmelere uyulmasını ve geçmiş
            yıllardaki eşleşmelerin tekrar etmemesini garanti eder.
          </p>
        </div>

        {/* Visual Architecture Mini-Diagram */}
        <div className="grid grid-cols-3 gap-3 rounded-2xl bg-background p-4 border border-border">
          <div className="rounded-xl bg-surface p-3 border border-border text-center space-y-1">
            <Lock className="mx-auto h-4 w-4 text-primary" />
            <div className="text-xs font-bold text-foreground">Atomik Kilit</div>
            <div className="text-[10px] text-muted">Değiştirilemez sonuç</div>
          </div>
          <div className="rounded-xl bg-surface p-3 border border-border text-center space-y-1">
            <Ban className="mx-auto h-4 w-4 text-accent" />
            <div className="text-xs font-bold text-foreground">Yasaklı Çiftler</div>
            <div className="text-[10px] text-muted">Eş / yönetici kuralı</div>
          </div>
          <div className="rounded-xl bg-surface p-3 border border-border text-center space-y-1">
            <Sparkles className="mx-auto h-4 w-4 text-gold-dark" />
            <div className="text-xs font-bold text-foreground">Tekrar Önleme</div>
            <div className="text-[10px] text-muted">Önceki yılları hatırlar</div>
          </div>
        </div>
      </div>

      {/* Feature 2: Luxury Wishlist Intelligence */}
      <div className="lg:col-span-5 rounded-3xl bg-primary-deep text-white p-7 sm:p-8 flex flex-col justify-between gap-6 border border-gold/30 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -bottom-8 h-40 w-40 rounded-full bg-gold/15 blur-2xl"
        />
        <div className="space-y-3 relative z-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-gold">
            <Heart className="h-3.5 w-3.5" />
            Kişiye Özel Hediye Zekâsı
          </span>
          <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold leading-snug">
            &ldquo;Ne alsam?&rdquo; stresine son.
          </h3>
          <p className="text-sm text-white/80 leading-relaxed">
            Çalışanlar hobilerini, sevdiği renkleri, alerjilerini ve özel notlarını
            yalnızca kendi gizli eşleşmesine özel paylaşır.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 relative z-10">
          {[
            "Filtre Kahve",
            "Bordo & Krem",
            "Bilim Kurgu",
            "Masaüstü Düzen",
            "Parfüm Hariç",
            "Minimalist Defter",
          ].map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-medium text-white/90"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Feature 3: Executive Analytics */}
      <div className="lg:col-span-4 rounded-3xl border border-border bg-surface p-7 space-y-4 hover:border-border-strong transition-colors">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-soft text-gold-dark border border-gold/40">
          <BarChart3 className="h-5 w-5" />
        </div>
        <h3 className="text-lg font-bold text-foreground">Canlı İK Analitiği</h3>
        <p className="text-sm text-muted leading-relaxed">
          Katılım oranı, tercih tamamlama yüzdesi, zarf açılma ve hediye teslim
          metriklerini Recharts grafikleriyle anlık takip edin.
        </p>
      </div>

      {/* Feature 4: Automated Notifications */}
      <div className="lg:col-span-4 rounded-3xl border border-border bg-surface p-7 space-y-4 hover:border-border-strong transition-colors">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent/10 text-accent">
          <Bell className="h-5 w-5" />
        </div>
        <h3 className="text-lg font-bold text-foreground">Akıllı Hatırlatmalar</h3>
        <p className="text-sm text-muted leading-relaxed">
          Katılmayan çalışanlara tek tıkla katılım hatırlatması, teslim günü yaklaşırken
          otomatik e-posta ve uygulama içi bildirim gönderin.
        </p>
      </div>

      {/* Feature 5: Multi-Tenant KVKK Security */}
      <div className="lg:col-span-4 rounded-3xl border border-border bg-surface p-7 space-y-4 hover:border-border-strong transition-colors">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-success-soft text-success">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <h3 className="text-lg font-bold text-foreground">Kurumsal KVKK & İzolasyon</h3>
        <p className="text-sm text-muted leading-relaxed">
          Her şirket tamamen izole bir çalışma alanına sahiptir. Denetim kayıtları
          (Audit Log), güvenli oturum ve şifreli parola saklama standarttır.
        </p>
      </div>

      {/* Feature 6: Multi-Event Yearly Calendar Banner */}
      <div className="lg:col-span-12 rounded-3xl border border-border bg-background p-6 sm:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-gold shadow-sm">
            <Building2 className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h3 className="font-[family-name:var(--font-display)] text-xl font-bold text-primary-deep">
              Yılda sadece bir kez değil, tüm kurumsal takviminizde yanınızda
            </h3>
            <p className="text-sm text-muted max-w-2xl">
              Aynı şirket içinde sınırsız etkinlik oluşturun: Yılbaşı, Şirket Yıldönümü,
              Departman Kaynaşması, Hibrit Ekip Sürprizleri ve daha fazlası.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          {["Yılbaşı", "Yıldönümü", "Takım İçi", "Hibrit Ofis"].map((pill) => (
            <span
              key={pill}
              className="rounded-full bg-surface border border-border px-3.5 py-1.5 text-xs font-semibold text-foreground"
            >
              {pill}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
