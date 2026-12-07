"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { toast } from "sonner";
import { Download, Save, Trash2 } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/components/i18n/I18nProvider";

interface ProfileFormProps {
  initial: {
    name: string;
    email: string;
    department: string;
    jobTitle: string;
  };
}

export function ProfileForm({ initial }: ProfileFormProps) {
  const { locale } = useI18n();
  const [name, setName] = useState(initial.name);
  const [department, setDepartment] = useState(initial.department);
  const [jobTitle, setJobTitle] = useState(initial.jobTitle);
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleting, setDeleting] = useState(false);

  const ui =
    locale === "tr"
      ? {
          eyebrow: "Hesap Ayarları",
          title: "Profilim",
          nameLabel: "Ad Soyad",
          deptLabel: "Departman",
          deptPlaceholder: "Yazılım, İnsan Kaynakları, Satış...",
          jobLabel: "Unvan",
          jobPlaceholder: "Kıdemli Uzman, Takım Lideri...",
          saveBtn: "Değişiklikleri Kaydet",
          dataTitle: "Veri ve Gizlilik Haklarım",
          dataDesc: "Kişisel verilerinizi JSON formatında indirebilir veya hesabınızı anonimleştirerek silebilirsiniz.",
          exportBtn: "Verilerimi İndir (JSON)",
          deleteBtn: "Hesabımı Sil",
          deleteTitle: "Hesabınızı Silmek İstediğinize Emin misiniz?",
          deleteDesc: "Bu işlem geri alınamaz. Profiliniz anonimleştirilir ve tercihleriniz kalıcı olarak silinir. Onaylamak için parolanızı girin.",
          passwordPlaceholder: "Mevcut parolanız",
          cancel: "Vazgeç",
          confirmDelete: "Kalıcı Olarak Sil",
          errSave: "Profil güncellenemedi.",
          errConn: "Bağlantı hatası oluştu.",
          errDelete: "Hesap silinemedi.",
        }
      : locale === "de"
        ? {
            eyebrow: "Kontoeinstellungen",
            title: "Mein Profil",
            nameLabel: "Vor- und Nachname",
            deptLabel: "Abteilung",
            deptPlaceholder: "Engineering, HR, Vertrieb...",
            jobLabel: "Position",
            jobPlaceholder: "Senior Specialist, Teamleiter...",
            saveBtn: "Änderungen speichern",
            dataTitle: "Datenschutz & DSGVO-Rechte",
            dataDesc: "Laden Sie Ihre personenbezogenen Daten als JSON herunter oder löschen Sie Ihr Konto dauerhaft.",
            exportBtn: "Meine Daten exportieren (JSON)",
            deleteBtn: "Konto löschen",
            deleteTitle: "Konto wirklich dauerhaft löschen?",
            deleteDesc: "Dieser Vorgang kann nicht rückgängig gemacht werden. Geben Sie Ihr aktuelles Passwort zur Bestätigung ein.",
            passwordPlaceholder: "Aktuelles Passwort",
            cancel: "Abbrechen",
            confirmDelete: "Dauerhaft löschen",
            errSave: "Profil konnte nicht aktualisiert werden.",
            errConn: "Verbindungsfehler.",
            errDelete: "Konto konnte nicht gelöscht werden.",
          }
        : {
            eyebrow: "Account Settings",
            title: "My Profile",
            nameLabel: "Full Name",
            deptLabel: "Department",
            deptPlaceholder: "Engineering, HR, Sales...",
            jobLabel: "Job Title",
            jobPlaceholder: "Senior Specialist, Team Lead...",
            saveBtn: "Save Changes",
            dataTitle: "Privacy & GDPR Data Rights",
            dataDesc: "Download a copy of your personal data in JSON format or permanently anonymize and delete your account.",
            exportBtn: "Download My Data (JSON)",
            deleteBtn: "Delete Account",
            deleteTitle: "Are you sure you want to delete your account?",
            deleteDesc: "This action cannot be undone. Your profile will be anonymized and your gift preferences permanently removed. Enter your current password to confirm.",
            passwordPlaceholder: "Current password",
            cancel: "Cancel",
            confirmDelete: "Permanently Delete",
            errSave: "Could not update profile.",
            errConn: "Connection error.",
            errDelete: "Could not delete account.",
          };

  async function handleDeleteAccount() {
    setDeleting(true);
    try {
      const res = await fetch("/api/profile", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: deletePassword }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || ui.errDelete);
        return;
      }
      toast.success(json.message);
      await signOut({ callbackUrl: "/" });
    } finally {
      setDeleting(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, department, jobTitle }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || ui.errSave);
      } else {
        toast.success(data.message);
      }
    } catch {
      toast.error(ui.errConn);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-gold-dark">
          {ui.eyebrow}
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-primary-deep">
          {ui.title}
        </h1>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3.5">
            <Avatar name={name || initial.name} size="lg" variant="burgundy" />
            <div>
              <CardTitle>{name || initial.name}</CardTitle>
              <p className="text-xs text-muted">{initial.email}</p>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-foreground">
                {ui.nameLabel}
              </label>
              <Input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-foreground">
                {ui.deptLabel}
              </label>
              <Input
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder={ui.deptPlaceholder}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-foreground">
                {ui.jobLabel}
              </label>
              <Input
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder={ui.jobPlaceholder}
              />
            </div>

            <Button type="submit" loading={saving}>
              <Save className="h-4 w-4" />
              {ui.saveBtn}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Privacy & GDPR Data Rights */}
      <Card>
        <CardHeader>
          <CardTitle>{ui.dataTitle}</CardTitle>
          <CardDescription>{ui.dataDesc}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-3">
          <a
            href="/api/profile/export"
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground hover:bg-surface-muted transition-colors"
          >
            <Download className="h-4 w-4 text-primary" />
            {ui.exportBtn}
          </a>

          <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="danger">
                <Trash2 className="h-4 w-4" />
                {ui.deleteBtn}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{ui.deleteTitle}</DialogTitle>
                <DialogDescription>{ui.deleteDesc}</DialogDescription>
              </DialogHeader>
              <Input
                type="password"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                placeholder={ui.passwordPlaceholder}
              />
              <DialogFooter>
                <Button variant="outline" onClick={() => setDeleteOpen(false)}>
                  {ui.cancel}
                </Button>
                <Button
                  variant="danger"
                  loading={deleting}
                  disabled={!deletePassword}
                  onClick={handleDeleteAccount}
                >
                  {ui.confirmDelete}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    </div>
  );
}
