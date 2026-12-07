"use client";

import { useState } from "react";
import { toast } from "sonner";
import type { PlanTier } from "@prisma/client";
import { Select } from "@/components/ui/input";

export function PlanSelector({
  companyId,
  initialPlan,
}: {
  companyId: string;
  initialPlan: PlanTier;
}) {
  const [plan, setPlan] = useState<PlanTier>(initialPlan);
  const [saving, setSaving] = useState(false);

  async function handleChange(next: PlanTier) {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/companies/${companyId}/plan`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: next }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Paket güncellenemedi.");
      } else {
        setPlan(next);
        toast.success(`Şirket paketi ${next} olarak güncellendi.`);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <Select
      disabled={saving}
      value={plan}
      onChange={(e) => handleChange(e.target.value as PlanTier)}
      className="w-36 h-8 py-1 text-xs"
      aria-label="Şirket abonelik paketi"
    >
      <option value="FREE">FREE</option>
      <option value="STARTER">STARTER</option>
      <option value="PRO">PRO</option>
      <option value="ENTERPRISE">ENTERPRISE</option>
    </Select>
  );
}
