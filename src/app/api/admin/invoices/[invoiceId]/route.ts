import { NextRequest, NextResponse } from "next/server";
import { InvoiceStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  forbiddenResponse,
  getSessionUser,
  isSystemAdmin,
  unauthorizedResponse,
} from "@/lib/session";
import { csrfErrorResponse, getClientIp, verifyCsrfOrigin } from "@/lib/security";
import { writeAuditLog } from "@/lib/audit";

const updateInvoiceSchema = z.object({
  status: z.enum(["DRAFT", "PENDING", "PAID", "FAILED", "REFUNDED", "CANCELED"]),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ invoiceId: string }> }
) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const actor = await getSessionUser();
  if (!actor) return unauthorizedResponse();
  if (!isSystemAdmin(actor.role)) return forbiddenResponse();

  const { invoiceId } = await context.params;
  const existing = await prisma.invoice.findUnique({ where: { id: invoiceId } });
  if (!existing) {
    return NextResponse.json({ error: "Fatura bulunamadı." }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const parsed = updateInvoiceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Geçersiz fatura durumu." }, { status: 400 });
  }

  const nextStatus = parsed.data.status as InvoiceStatus;
  const updated = await prisma.invoice.update({
    where: { id: invoiceId },
    data: {
      status: nextStatus,
      paidAt:
        nextStatus === InvoiceStatus.PAID
          ? existing.paidAt ?? new Date()
          : existing.paidAt,
    },
  });

  await writeAuditLog({
    companyId: existing.companyId,
    actorId: actor.id,
    action: "ADMIN_INVOICE_UPDATED",
    entityType: "Invoice",
    entityId: updated.id,
    metadata: { previousStatus: existing.status, nextStatus },
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({
    invoice: updated,
    message: "Fatura durumu güncellendi.",
  });
}
