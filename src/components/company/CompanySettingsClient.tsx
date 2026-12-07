"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Building2, Lock, Plus, Save, Trash2, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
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
  canManageCompany: boolean;
  canManageDepartments: boolean;
  hasDepartmentsFeature: boolean;
  hasBrandingFeature: boolean;
}

export function CompanySettingsClient({
  company,
  departments: initialDepartments,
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
      </Tabs>
    </div>
  );
}
