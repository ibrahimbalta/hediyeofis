import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  forbiddenResponse,
  getSessionUser,
  requireCompanyPermission,
  unauthorizedResponse,
} from "@/lib/session";
import { csrfErrorResponse, getClientIp, verifyCsrfOrigin } from "@/lib/security";
import { writeAuditLog } from "@/lib/audit";

const renameSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Departman adı en az 2 karakter olmalıdır.")
    .max(60),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ companyId: string; departmentId: string }> }
) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const { companyId, departmentId } = await context.params;
  const actor = await requireCompanyPermission(user.id, companyId, "departments.manage");
  if (!actor) return forbiddenResponse();

  const existing = await prisma.department.findFirst({
    where: { id: departmentId, companyId },
  });
  if (!existing) {
    return NextResponse.json({ error: "Departman bulunamadı." }, { status: 404 });
  }

  const body = await request.json();
  const parsed = renameSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Geçersiz ad." },
      { status: 400 }
    );
  }

  const updated = await prisma.department.update({
    where: { id: departmentId },
    data: { name: parsed.data.name },
  });

  await writeAuditLog({
    companyId,
    actorId: user.id,
    action: "DEPARTMENT_RENAMED",
    entityType: "Department",
    entityId: departmentId,
    metadata: { name: updated.name },
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({ department: updated });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ companyId: string; departmentId: string }> }
) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const { companyId, departmentId } = await context.params;
  const actor = await requireCompanyPermission(user.id, companyId, "departments.manage");
  if (!actor) return forbiddenResponse();

  const deleted = await prisma.department.deleteMany({
    where: { id: departmentId, companyId },
  });
  if (deleted.count === 0) {
    return NextResponse.json({ error: "Departman bulunamadı." }, { status: 404 });
  }

  await writeAuditLog({
    companyId,
    actorId: user.id,
    action: "DEPARTMENT_DELETED",
    entityType: "Department",
    entityId: departmentId,
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({ message: "Departman silindi." });
}
