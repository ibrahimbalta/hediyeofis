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

interface ProfileFormProps {
  initial: {
    name: string;
    email: string;
    department: string;
    jobTitle: string;
  };
}

export function ProfileForm({ initial }: ProfileFormProps) {
  const [name, setName] = useState(initial.name);
  const [department, setDepartment] = useState(initial.department);
  const [jobTitle, setJobTitle] = useState(initial.jobTitle);
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleting, setDeleting] = useState(false);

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
        toast.error(json.error || "Hesap silinemedi.");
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
        toast.error(data.error || "Profil güncellenemedi.");
      } else {
        toast.success(data.message);
      }
    } catch {
      toast.error("Bağlantı hatası oluştu.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-gold-dark">
          Hesap Ayarları
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-primary-deep">
          Profilim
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
                Ad Soyad
              </label>
              <Input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-foreground">
                Departman
              </label>
              <Input
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="Yazılım, İnsan Kaynakları, Satış..."
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-foreground">
                Unvan
              </label>
              <Input
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="Kıdemli Uzman, Takım Lideri..."
              />
            </div>

            <Button type="submit" loading={saving}>
              <Save className="h-4 w-4" />
              Değişiklikleri Kaydet
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* KVKK Data Rights */}
      <Card>
        <CardHeader>
          <CardTitle>KVKK Veri Haklarım</CardTitle>
          <CardDescription>
            Kişisel verilerinizi JSON formatında indirebilir veya hesabınızı anonimleştirerek silebilirsiniz.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-3">
          <a
            href="/api/profile/export"
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground hover:bg-surface-muted transition-colors"
          >
            <Download className="h-4 w-4 text-primary" />
            Verilerimi İndir (JSON)
          </a>

          <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="danger">
                <Trash2 className="h-4 w-4" />
                Hesabımı Sil
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Hesabınızı Silmek İstediğinize Emin misiniz?</DialogTitle>
                <DialogDescription>
                  Bu işlem geri alınamaz. Profiliniz anonimleştirilir, hediye tercihleriniz
                  ve push abonelikleriniz kalıcı olarak silinir. Onaylamak için mevcut
                  parolanızı girin.
                </DialogDescription>
              </DialogHeader>
              <Input
                type="password"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                placeholder="Mevcut parolanız"
              />
              <DialogFooter>
                <Button variant="outline" onClick={() => setDeleteOpen(false)}>
                  Vazgeç
                </Button>
                <Button
                  variant="danger"
                  loading={deleting}
                  disabled={!deletePassword}
                  onClick={handleDeleteAccount}
                >
                  Kalıcı Olarak Sil
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    </div>
  );
}
