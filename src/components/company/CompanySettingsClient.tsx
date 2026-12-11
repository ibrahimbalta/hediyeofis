"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Award,
  Building2,
  Cake,
  CheckCircle2,
  Lock,
  MessageSquare,
  Plus,
  Save,
  Send,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import type { CompanyWebhookSettings } from "@/lib/webhooks";
import type { CelebrationEntry, CelebrationType } from "@/lib/celebrations";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/ui/states";
import { useI18n } from "@/components/i18n/I18nProvider";

interface DepartmentRow {
  id: string;
  name: string;
  memberCount: number;
}

interface CompanySettingsProps {
  company: {
    id: string;
    name: string;
    industry: string | null;
    description: string | null;
    website: string | null;
    logoUrl: string | null;
    brandColor: string | null;
  };
  departments: DepartmentRow[];
  webhookSettings: CompanyWebhookSettings;
  celebrations: Array<CelebrationEntry & { daysUntil: number }>;
  canManageCompany: boolean;
  canManageDepartments: boolean;
  hasDepartmentsFeature: boolean;
  hasBrandingFeature: boolean;
}

export function CompanySettingsClient({
  company,
  departments: initialDepartments,
  webhookSettings,
  celebrations: initialCelebrations,
  canManageCompany,
  canManageDepartments,
  hasDepartmentsFeature,
  hasBrandingFeature,
}: CompanySettingsProps) {
  const router = useRouter();
  const { locale } = useI18n();
  const [name, setName] = useState(company.name);
  const [industry, setIndustry] = useState(company.industry ?? "");
  const [description, setDescription] = useState(company.description ?? "");
  const [website, setWebsite] = useState(company.website ?? "");
  const [logoUrl, setLogoUrl] = useState(company.logoUrl ?? "");
  const [brandColor, setBrandColor] = useState(company.brandColor ?? "");
  const [saving, setSaving] = useState(false);

  const [slackWebhookUrl, setSlackWebhookUrl] = useState(webhookSettings.slackWebhookUrl);
  const [teamsWebhookUrl, setTeamsWebhookUrl] = useState(webhookSettings.teamsWebhookUrl);
  const [notifyOnNewEvent, setNotifyOnNewEvent] = useState(webhookSettings.notifyOnNewEvent);
  const [notifyOnDraw, setNotifyOnDraw] = useState(webhookSettings.notifyOnDraw);
  const [notifyOnReminder, setNotifyOnReminder] = useState(webhookSettings.notifyOnReminder);
  const [savingWebhooks, setSavingWebhooks] = useState(false);
  const [testingWebhooks, setTestingWebhooks] = useState(false);

  const [celebrations, setCelebrations] =
    useState<Array<CelebrationEntry & { daysUntil: number }>>(initialCelebrations);
  const [celName, setCelName] = useState("");
  const [celType, setCelType] = useState<CelebrationType>("BIRTHDAY");
  const [celMonth, setCelMonth] = useState(1);
  const [celDay, setCelDay] = useState(1);
  const [celDept, setCelDept] = useState("");
  const [savingCel, setSavingCel] = useState(false);
  const [shoutingId, setShoutingId] = useState<string | null>(null);

  const [departments, setDepartments] = useState<DepartmentRow[]>(initialDepartments);
  const [newDept, setNewDept] = useState("");
  const [addingDept, setAddingDept] = useState(false);

  const ui =
    locale === "tr"
      ? {
          eyebrow: "Kurumsal Yapılandırma",
          title: "Şirket Ayarları",
          tabProfile: "Şirket Profili",
          tabDepts: "Departmanlar",
          profileTitle: "Şirket Bilgileri & Kurumsal Kimlik",
          profileDesc: "Şirket profilinizi, logonuzu ve kurumsal bağlantılarınızı düzenleyin.",
          companyName: "Şirket Adı",
          industry: "Sektör",
          industryPh: "Teknoloji, Finans, Üretim...",
          description: "Açıklama",
          descPh: "Şirketiniz hakkında kısa bilgi...",
          website: "Web Sitesi (https://)",
          websitePh: "https://sirketiniz.com",
          logoUrl: "Logo URL (https://)",
          brandColor: "Özel Marka Rengi (#RRGGBB)",
          save: "Kaydet",
          deptTitle: "Departman Yönetimi",
          deptDesc: "Departman bazlı etkinlikler ve akıllı eşleştirme kuralları için takımlarınızı tanımlayın.",
          deptPh: "Örn: Yazılım, İnsan Kaynakları, Satış...",
          add: "Ekle",
          emptyDeptTitle: "Henüz departman oluşturulmadı",
          emptyDeptDesc: "Yazılım, Pazarlama, Finans gibi departmanları ekleyerek departman bazlı etkinlikler açabilirsiniz.",
          membersUnit: "çalışan",
          tabIntegrations: "Slack & Teams",
          intTitle: "Slack & Microsoft Teams Bildirimleri",
          intDesc:
            "Yeni etkinlik duyurularını ve gizli çekiliş tamamlanma bildirimlerini (eşleşmeleri ifşa etmeden) doğrudan şirketinizin Slack veya Teams kanalına gönderin.",
          slackLabel: "Slack Incoming Webhook URL",
          slackHint: "Slack App → Incoming Webhooks → https://hooks.slack.com/services/...",
          teamsLabel: "Microsoft Teams Webhook / Workflow URL",
          teamsHint: "Teams Kanalı → Workflows / Incoming Webhook → https://*.webhook.office.com/...",
          connected: "Bağlı",
          notConnected: "Bağlı Değil",
          eventsHeading: "Hangi olaylarda kanala bildirim gitsin?",
          evNew: "Yeni hediyeleşme etkinliği oluşturulduğunda",
          evDraw: "Gizli çekiliş tamamlandığında (\"Gizemli Zarfını Aç!\" duyurusu)",
          evReminder: "Etkinlik ve teslimat hatırlatmalarında",
          testBtn: "Test Mesajı Gönder",
          saveWebhooks: "Entegrasyonu Kaydet",
        }
      : locale === "de"
        ? {
            eyebrow: "Unternehmenskonfiguration",
            title: "Firmeneinstellungen",
            tabProfile: "Firmenprofil",
            tabDepts: "Abteilungen",
            profileTitle: "Firmendaten & Markenidentität",
            profileDesc: "Verwalten Sie Firmenprofil, Logo und offizielle Links.",
            companyName: "Firmenname",
            industry: "Branche",
            industryPh: "Technologie, Finanzen, Handel...",
            description: "Beschreibung",
            descPh: "Kurze Beschreibung Ihres Unternehmens...",
            website: "Webseite (https://)",
            websitePh: "https://ihrefirma.de",
            logoUrl: "Logo-URL (https://)",
            brandColor: "Eigene Markenfarbe (#RRGGBB)",
            save: "Speichern",
            deptTitle: "Abteilungsverwaltung",
            deptDesc: "Legen Sie Abteilungen für gezielte Events und smarte Zuordnungsregeln an.",
            deptPh: "z. B. Engineering, HR, Vertrieb...",
            add: "Hinzufügen",
            emptyDeptTitle: "Noch keine Abteilungen angelegt",
            emptyDeptDesc: "Fügen Sie Abteilungen hinzu, um abteilungsspezifische Events zu starten.",
            membersUnit: "Mitarbeitende",
            tabIntegrations: "Slack & Teams",
            intTitle: "Slack & Microsoft Teams Benachrichtigungen",
            intDesc:
              "Senden Sie neue Event-Ankündigungen und Auslosungs-Benachrichtigungen (ohne Zuordnungen zu verraten) direkt in Ihren Team-Kanal.",
            slackLabel: "Slack Incoming Webhook URL",
            slackHint: "Slack App → Incoming Webhooks → https://hooks.slack.com/services/...",
            teamsLabel: "Microsoft Teams Webhook / Workflow URL",
            teamsHint: "Teams-Kanal → Workflows / Webhook → https://*.webhook.office.com/...",
            connected: "Verbunden",
            notConnected: "Nicht verbunden",
            eventsHeading: "Benachrichtigungsauslöser",
            evNew: "Wenn ein neues Event erstellt wird",
            evDraw: "Wenn die geheime Auslosung abgeschlossen ist (\"Umschlag öffnen!\")",
            evReminder: "Bei Event- und Liefer-Erinnerungen",
            testBtn: "Testnachricht senden",
            saveWebhooks: "Integration speichern",
          }
        : {
            eyebrow: "Corporate Configuration",
            title: "Company Settings",
            tabProfile: "Company Profile",
            tabDepts: "Departments",
            profileTitle: "Company Information & Brand Identity",
            profileDesc: "Manage your company profile, logo, and corporate links.",
            companyName: "Company Name",
            industry: "Industry",
            industryPh: "Technology, Finance, Retail...",
            description: "Description",
            descPh: "Brief description about your company...",
            website: "Website (https://)",
            websitePh: "https://yourcompany.com",
            logoUrl: "Logo URL (https://)",
            brandColor: "Custom Brand Color (#RRGGBB)",
            save: "Save Changes",
            deptTitle: "Department Management",
            deptDesc: "Define teams for department-scoped events and smart matching rules.",
            deptPh: "e.g. Engineering, HR, Sales...",
            add: "Add",
            emptyDeptTitle: "No departments created yet",
            emptyDeptDesc: "Add departments like Engineering, Marketing, or Finance to run scoped events.",
            membersUnit: "employees",
            tabIntegrations: "Slack & Teams",
            intTitle: "Slack & Microsoft Teams Notifications",
            intDesc:
              "Automatically post new event announcements and secret draw alerts (with zero match spoilers) directly to your team's Slack or Microsoft Teams channel.",
            slackLabel: "Slack Incoming Webhook URL",
            slackHint: "Slack App → Incoming Webhooks → https://hooks.slack.com/services/...",
            teamsLabel: "Microsoft Teams Webhook / Workflow URL",
            teamsHint: "Teams Channel → Workflows / Webhook → https://*.webhook.office.com/...",
            connected: "Connected",
            notConnected: "Not Connected",
            eventsHeading: "Notification Triggers",
            evNew: "When a new gifting event is created",
            evDraw: "When the secret draw completes (\"Open Your Mystery Envelope!\")",
            evReminder: "For event participation & gift delivery reminders",
            testBtn: "Send Test Message",
            saveWebhooks: "Save Integration",
          };

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/companies/${company.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          industry: industry || null,
          description: description || null,
          website: website || null,
          logoUrl: logoUrl || null,
          ...(hasBrandingFeature ? { brandColor: brandColor || null } : {}),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Could not save settings.");
      } else {
        toast.success(json.message);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleAddDepartment(e: React.FormEvent) {
    e.preventDefault();
    if (!newDept.trim()) return;
    setAddingDept(true);
    try {
      const res = await fetch(`/api/companies/${company.id}/departments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newDept.trim() }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Could not add department.");
      } else {
        setDepartments((prev) =>
          [...prev, { id: json.department.id, name: json.department.name, memberCount: 0 }].sort(
            (a, b) => a.name.localeCompare(b.name)
          )
        );
        setNewDept("");
        toast.success("Department added.");
      }
    } finally {
      setAddingDept(false);
    }
  }

  async function handleSaveWebhooks(e: React.FormEvent) {
    e.preventDefault();
    setSavingWebhooks(true);
    try {
      const res = await fetch(`/api/companies/${company.id}/webhooks`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slackWebhookUrl,
          teamsWebhookUrl,
          notifyOnNewEvent,
          notifyOnDraw,
          notifyOnReminder,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Could not save webhook settings.");
      } else {
        toast.success(json.message);
        router.refresh();
      }
    } finally {
      setSavingWebhooks(false);
    }
  }

  async function handleTestWebhooks() {
    setTestingWebhooks(true);
    try {
      const res = await fetch(`/api/companies/${company.id}/webhooks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slackWebhookUrl,
          teamsWebhookUrl,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Test message failed.");
      } else {
        toast.success(json.message);
      }
    } finally {
      setTestingWebhooks(false);
    }
  }

  async function persistCelebrations(nextItems: CelebrationEntry[]) {
    setSavingCel(true);
    try {
      const res = await fetch(`/api/companies/${company.id}/celebrations`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: nextItems }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Could not save celebration calendar.");
      } else {
        setCelebrations(json.items ?? []);
        toast.success(json.message);
      }
    } finally {
      setSavingCel(false);
    }
  }

  async function handleAddCelebration(e: React.FormEvent) {
    e.preventDefault();
    if (!celName.trim()) return;
    const entry: CelebrationEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: celName.trim(),
      type: celType,
      month: celMonth,
      day: celDay,
      ...(celDept.trim() ? { department: celDept.trim() } : {}),
    };
    const next = [...celebrations.map(({ daysUntil: _d, ...rest }) => rest), entry];
    await persistCelebrations(next);
    setCelName("");
    setCelDept("");
  }

  async function handleDeleteCelebration(id: string) {
    const next = celebrations
      .filter((c) => c.id !== id)
      .map(({ daysUntil: _d, ...rest }) => rest);
    await persistCelebrations(next);
  }

  async function handleCelebrationShoutout(id: string) {
    setShoutingId(id);
    try {
      const res = await fetch(`/api/companies/${company.id}/celebrations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Shoutout failed.");
      } else {
        toast.success(json.message);
      }
    } finally {
      setShoutingId(null);
    }
  }

  async function handleDeleteDepartment(id: string) {
    const res = await fetch(`/api/companies/${company.id}/departments/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setDepartments((prev) => prev.filter((d) => d.id !== id));
      toast.success("Department removed.");
    } else {
      toast.error("Could not delete department.");
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-gold-dark">
          {ui.eyebrow}
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-primary-deep">
          {ui.title}
        </h1>
      </div>

      <Tabs defaultValue={canManageCompany ? "profile" : "departments"}>
        <TabsList>
          {canManageCompany && <TabsTrigger value="profile">{ui.tabProfile}</TabsTrigger>}
          {canManageDepartments && (
            <TabsTrigger value="departments">
              {ui.tabDepts} ({departments.length})
            </TabsTrigger>
          )}
          {canManageCompany && (
            <TabsTrigger value="integrations">{ui.tabIntegrations}</TabsTrigger>
          )}
          {canManageCompany && (
            <TabsTrigger value="celebrations">
              {locale === "tr"
                ? `Kutlama Takvimi (${celebrations.length})`
                : locale === "de"
                  ? `Feier-Kalender (${celebrations.length})`
                  : `Celebrations (${celebrations.length})`}
            </TabsTrigger>
          )}
        </TabsList>

        {canManageCompany && (
          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-primary" />
                  {ui.profileTitle}
                </CardTitle>
                <CardDescription>{ui.profileDesc}</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={saveProfile} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-foreground">
                        {ui.companyName}
                      </label>
                      <Input required value={name} onChange={(e) => setName(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-foreground">
                        {ui.industry}
                      </label>
                      <Input
                        value={industry}
                        onChange={(e) => setIndustry(e.target.value)}
                        placeholder={ui.industryPh}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-foreground">
                      {ui.description}
                    </label>
                    <Textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder={ui.descPh}
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-foreground">
                        {ui.website}
                      </label>
                      <Input
                        type="url"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                        placeholder={ui.websitePh}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-foreground">
                        {ui.logoUrl}
                      </label>
                      <Input
                        type="url"
                        value={logoUrl}
                        onChange={(e) => setLogoUrl(e.target.value)}
                        placeholder="https://.../logo.png"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <label className="block text-xs font-semibold text-foreground">
                        {ui.brandColor}
                      </label>
                      {!hasBrandingFeature && (
                        <Badge variant="gold">
                          <Lock className="h-3 w-3" /> ENTERPRISE
                        </Badge>
                      )}
                    </div>
                    <Input
                      disabled={!hasBrandingFeature}
                      value={brandColor}
                      onChange={(e) => setBrandColor(e.target.value)}
                      placeholder="#7B1738"
                    />
                  </div>

                  <Button type="submit" loading={saving}>
                    <Save className="h-4 w-4" />
                    {ui.save}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {canManageDepartments && (
          <TabsContent value="departments">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-primary" />
                      {ui.deptTitle}
                    </CardTitle>
                    <CardDescription>{ui.deptDesc}</CardDescription>
                  </div>
                  {!hasDepartmentsFeature && (
                    <Badge variant="gold">
                      <Lock className="h-3 w-3" /> PRO
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <form onSubmit={handleAddDepartment} className="flex gap-2.5">
                  <Input
                    disabled={!hasDepartmentsFeature}
                    value={newDept}
                    onChange={(e) => setNewDept(e.target.value)}
                    placeholder={ui.deptPh}
                  />
                  <Button
                    type="submit"
                    disabled={!hasDepartmentsFeature || !newDept.trim()}
                    loading={addingDept}
                  >
                    <Plus className="h-4 w-4" />
                    {ui.add}
                  </Button>
                </form>

                {departments.length === 0 ? (
                  <EmptyState
                    icon={<Users className="h-5 w-5" />}
                    title={ui.emptyDeptTitle}
                    description={ui.emptyDeptDesc}
                  />
                ) : (
                  <div className="divide-y divide-border">
                    {departments.map((d) => (
                      <div
                        key={d.id}
                        className="py-3 flex items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-sm font-semibold text-foreground">{d.name}</p>
                          <p className="text-xs text-muted tabular-nums">
                            {d.memberCount} {ui.membersUnit}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteDepartment(d.id)}
                          aria-label={d.name}
                        >
                          <Trash2 className="h-4 w-4 text-error" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {canManageCompany && (
          <TabsContent value="integrations">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-primary" />
                  {ui.intTitle}
                </CardTitle>
                <CardDescription>{ui.intDesc}</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSaveWebhooks} className="space-y-5">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="slack-webhook"
                        className="block text-xs font-semibold text-foreground"
                      >
                        {ui.slackLabel}
                      </label>
                      <Badge variant={slackWebhookUrl.trim() ? "success" : "default"}>
                        {slackWebhookUrl.trim() ? (
                          <>
                            <CheckCircle2 className="h-3 w-3" /> {ui.connected}
                          </>
                        ) : (
                          ui.notConnected
                        )}
                      </Badge>
                    </div>
                    <Input
                      id="slack-webhook"
                      type="url"
                      value={slackWebhookUrl}
                      onChange={(e) => setSlackWebhookUrl(e.target.value)}
                      placeholder="https://hooks.slack.com/services/T00000000/B00000000/XXXXXXXXXXXXXXXX"
                    />
                    <p className="text-[11px] text-muted">{ui.slackHint}</p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="teams-webhook"
                        className="block text-xs font-semibold text-foreground"
                      >
                        {ui.teamsLabel}
                      </label>
                      <Badge variant={teamsWebhookUrl.trim() ? "success" : "default"}>
                        {teamsWebhookUrl.trim() ? (
                          <>
                            <CheckCircle2 className="h-3 w-3" /> {ui.connected}
                          </>
                        ) : (
                          ui.notConnected
                        )}
                      </Badge>
                    </div>
                    <Input
                      id="teams-webhook"
                      type="url"
                      value={teamsWebhookUrl}
                      onChange={(e) => setTeamsWebhookUrl(e.target.value)}
                      placeholder="https://company.webhook.office.com/webhookb2/..."
                    />
                    <p className="text-[11px] text-muted">{ui.teamsHint}</p>
                  </div>

                  <div className="rounded-xl border border-border bg-background/60 p-4 space-y-2.5">
                    <p className="text-xs font-bold text-foreground">{ui.eventsHeading}</p>
                    <label className="flex items-center gap-2.5 text-xs text-foreground/85 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notifyOnNewEvent}
                        onChange={(e) => setNotifyOnNewEvent(e.target.checked)}
                        className="h-4 w-4 rounded border-border accent-primary"
                      />
                      <span>{ui.evNew}</span>
                    </label>
                    <label className="flex items-center gap-2.5 text-xs text-foreground/85 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notifyOnDraw}
                        onChange={(e) => setNotifyOnDraw(e.target.checked)}
                        className="h-4 w-4 rounded border-border accent-primary"
                      />
                      <span>{ui.evDraw}</span>
                    </label>
                    <label className="flex items-center gap-2.5 text-xs text-foreground/85 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notifyOnReminder}
                        onChange={(e) => setNotifyOnReminder(e.target.checked)}
                        className="h-4 w-4 rounded border-border accent-primary"
                      />
                      <span>{ui.evReminder}</span>
                    </label>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <Button type="submit" loading={savingWebhooks}>
                      <Save className="h-4 w-4" />
                      {ui.saveWebhooks}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      loading={testingWebhooks}
                      disabled={!slackWebhookUrl.trim() && !teamsWebhookUrl.trim()}
                      onClick={handleTestWebhooks}
                    >
                      <Send className="h-4 w-4" />
                      {ui.testBtn}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {canManageCompany && (
          <TabsContent value="celebrations">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Cake className="h-4 w-4 text-primary" />
                  {locale === "tr"
                    ? "Yıllık Doğum Günü & İş Yıldönümü Takvimi"
                    : locale === "de"
                      ? "Geburtstags- & Jubiläums-Kalender"
                      : "Annual Birthday & Work Anniversary Calendar"}
                </CardTitle>
                <CardDescription>
                  {locale === "tr"
                    ? "Ekibinizin önemli günlerini kaydedin; yaklaşan kutlamaları takip edin ve tek tıkla Slack/Teams kanalında kutlayın."
                    : locale === "de"
                      ? "Speichern Sie Team-Geburtstage und Jubiläen — feiern Sie anstehende Anlässe mit 1 Klick in Slack/Teams."
                      : "Track team birthdays and work anniversaries year-round and send 1-click shoutouts to your Slack or Teams channel."}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <form
                  onSubmit={handleAddCelebration}
                  className="grid gap-3 sm:grid-cols-12 items-end rounded-2xl border border-border bg-background/60 p-4"
                >
                  <div className="sm:col-span-4 space-y-1">
                    <label className="block text-[11px] font-semibold text-foreground">
                      {locale === "tr" ? "Çalışan Adı" : locale === "de" ? "Name" : "Employee Name"}
                    </label>
                    <Input
                      required
                      value={celName}
                      onChange={(e) => setCelName(e.target.value)}
                      placeholder="Ayşe Yılmaz"
                    />
                  </div>
                  <div className="sm:col-span-3 space-y-1">
                    <label className="block text-[11px] font-semibold text-foreground">
                      {locale === "tr" ? "Tür" : locale === "de" ? "Typ" : "Type"}
                    </label>
                    <Select
                      value={celType}
                      onChange={(e) => setCelType(e.target.value as CelebrationType)}
                    >
                      <option value="BIRTHDAY">
                        {locale === "tr" ? "Doğum Günü" : locale === "de" ? "Geburtstag" : "Birthday"}
                      </option>
                      <option value="ANNIVERSARY">
                        {locale === "tr"
                          ? "İş Yıldönümü"
                          : locale === "de"
                            ? "Firmenjubiläum"
                            : "Work Anniversary"}
                      </option>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:col-span-3">
                    <div className="space-y-1">
                      <label className="block text-[11px] font-semibold text-foreground">
                        {locale === "tr" ? "Gün" : locale === "de" ? "Tag" : "Day"}
                      </label>
                      <Input
                        type="number"
                        min={1}
                        max={31}
                        value={celDay}
                        onChange={(e) => setCelDay(Number(e.target.value) || 1)}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[11px] font-semibold text-foreground">
                        {locale === "tr" ? "Ay" : locale === "de" ? "Monat" : "Month"}
                      </label>
                      <Input
                        type="number"
                        min={1}
                        max={12}
                        value={celMonth}
                        onChange={(e) => setCelMonth(Number(e.target.value) || 1)}
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <Button type="submit" loading={savingCel} className="w-full">
                      <Plus className="h-4 w-4" />
                      {ui.add}
                    </Button>
                  </div>
                </form>

                {celebrations.length === 0 ? (
                  <EmptyState
                    icon={<Sparkles className="h-5 w-5" />}
                    title={
                      locale === "tr"
                        ? "Henüz kutlama tarihi eklenmedi"
                        : locale === "de"
                          ? "Noch keine Termine eingetragen"
                          : "No celebrations added yet"
                    }
                    description={
                      locale === "tr"
                        ? "Doğum günleri ve iş yıldönümlerini ekleyerek yıl boyu canlı bir ofis kültürü oluşturun."
                        : locale === "de"
                          ? "Fügen Sie Geburtstage und Jubiläen hinzu, um das ganze Jahr über zu feiern."
                          : "Add birthdays and work anniversaries to keep workplace culture alive all year."
                    }
                  />
                ) : (
                  <div className="divide-y divide-border">
                    {celebrations.map((item) => (
                      <div
                        key={item.id}
                        className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gold-soft text-primary-deep border border-gold/40">
                            {item.type === "BIRTHDAY" ? (
                              <Cake className="h-4 w-4 text-primary" />
                            ) : (
                              <Award className="h-4 w-4 text-gold-dark" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-foreground truncate">
                              {item.name}
                            </p>
                            <p className="text-xs text-muted tabular-nums">
                              {String(item.day).padStart(2, "0")}.{String(item.month).padStart(2, "0")} ·{" "}
                              {item.daysUntil === 0
                                ? locale === "tr"
                                  ? "Bugün! 🎉"
                                  : locale === "de"
                                    ? "Heute! 🎉"
                                    : "Today! 🎉"
                                : locale === "tr"
                                  ? `${item.daysUntil} gün kaldı`
                                  : locale === "de"
                                    ? `in ${item.daysUntil} Tagen`
                                    : `in ${item.daysUntil} days`}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <Button
                            size="sm"
                            variant="outline"
                            loading={shoutingId === item.id}
                            onClick={() => handleCelebrationShoutout(item.id)}
                          >
                            <Send className="h-3.5 w-3.5" />
                            {locale === "tr"
                              ? "Kanalda Kutla"
                              : locale === "de"
                                ? "Im Kanal feiern"
                                : "Shoutout"}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDeleteCelebration(item.id)}
                            aria-label={item.name}
                          >
                            <Trash2 className="h-4 w-4 text-error" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
