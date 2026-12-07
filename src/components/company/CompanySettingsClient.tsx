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
        toast.error(json.error || "Ayarlar kaydedilemedi.");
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
        toast.error(json.error || "Departman eklenemedi.");
      } else {
        setDepartments((prev) =>
          [...prev, { id: json.department.id, name: json.department.name, memberCount: 0 }].sort(
            (a, b) => a.name.localeCompare(b.name, "tr")
          )
        );
        setNewDept("");
        toast.success("Departman eklendi.");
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
      toast.success("Departman silindi.");
    } else {
      toast.error("Departman silinemedi.");
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-gold-dark">
          Kurumsal Yapılandırma
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-primary-deep">
          Şirket Ayarları
        </h1>
      </div>

      <Tabs defaultValue={canManageCompany ? "profile" : "departments"}>
        <TabsList>
          {canManageCompany && <TabsTrigger value="profile">Şirket Profili</TabsTrigger>}
          {canManageDepartments && (
            <TabsTrigger value="departments">Departmanlar ({departments.length})</TabsTrigger>
          )}
        </TabsList>

        {canManageCompany && (
          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-primary" />
                  Şirket Bilgileri & Kurumsal Kimlik
                </CardTitle>
                <CardDescription>
                  Şirket profilinizi, logonuzu ve kurumsal bağlantılarınızı düzenleyin.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={saveProfile} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-foreground">
                        Şirket Adı
                      </label>
                      <Input required value={name} onChange={(e) => setName(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-foreground">
                        Sektör
                      </label>
                      <Input
                        value={industry}
                        onChange={(e) => setIndustry(e.target.value)}
                        placeholder="Teknoloji, Finans, Üretim..."
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-foreground">
                      Açıklama
                    </label>
                    <Textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Şirketiniz hakkında kısa bilgi..."
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-foreground">
                        Web Sitesi (https://)
                      </label>
                      <Input
                        type="url"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                        placeholder="https://sirketiniz.com"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-foreground">
                        Logo URL (https://)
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
                        Özel Marka Rengi (#RRGGBB)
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
                    Kaydet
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
                      Departman Yönetimi
                    </CardTitle>
                    <CardDescription>
                      Departman bazlı etkinlikler ve akıllı eşleştirme kuralları için takımlarınızı tanımlayın.
                    </CardDescription>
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
                    placeholder="Örn: Yazılım, İnsan Kaynakları, Satış..."
                  />
                  <Button
                    type="submit"
                    disabled={!hasDepartmentsFeature || !newDept.trim()}
                    loading={addingDept}
                  >
                    <Plus className="h-4 w-4" />
                    Ekle
                  </Button>
                </form>

                {departments.length === 0 ? (
                  <EmptyState
                    icon={<Users className="h-5 w-5" />}
                    title="Henüz departman oluşturulmadı"
                    description="Yazılım, Pazarlama, Finans gibi departmanları ekleyerek departman bazlı etkinlikler açabilirsiniz."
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
                            {d.memberCount} çalışan
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteDepartment(d.id)}
                          aria-label={`${d.name} departmanını sil`}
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
