import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  forbiddenResponse,
  getSessionUser,
  requireCompanyPermission,
  unauthorizedResponse,
  verifyCompanyMembership,
} from "@/lib/session";
import { csrfErrorResponse, getClientIp, verifyCsrfOrigin } from "@/lib/security";
import { writeAuditLog } from "@/lib/audit";
import { assertFeature, PlanLimitError } from "@/modules/billing/plans";

const deptSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Departman adı en az 2 karakter olmalıdır.")
    .max(60, "Departman adı en fazla 60 karakter olabilir."),
});

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ companyId: string }> }
) {
  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const { companyId } = await context.params;
  const membership = await verifyCompanyMembership(user.id, companyId);
  if (!membership) return forbiddenResponse();

  const departments = await prisma.department.findMany({
    where: { companyId },
    include: {
      _count: { select: { memberships: { where: { isActive: true } } } },
    },
    orderBy: { name: "asc" },
  });

  return NextResponse.json({
    departments: departments.map((d) => ({
      id: d.id,
      name: d.name,
      memberCount: d._count.memberships,
      createdAt: d.createdAt,
    })),
  });
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ companyId: string }> }
) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const { companyId } = await context.params;
  const actor = await requireCompanyPermission(user.id, companyId, "departments.manage");
  if (!actor) return forbiddenResponse("Departman yönetimi yetkiniz yok.");

  try {
    await assertFeature(companyId, "departments", "Departman Yönetimi");

    const body = await request.json();
    const parsed = deptSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Departman adı geçersiz." },
        { status: 400 }
      );
    }

    const existing = await prisma.department.findUnique({
      where: { companyId_name: { companyId, name: parsed.data.name } },
    });
    if (existing) {
      return NextResponse.json(
        { error: "Bu isimde bir departman zaten mevcut." },
        { status: 409 }
      );
    }

    const department = await prisma.department.create({
      data: { companyId, name: parsed.data.name },
    });

    await writeAuditLog({
      companyId,
      actorId: user.id,
      action: "DEPARTMENT_CREATED",
      entityType: "Department",
      entityId: department.id,
      metadata: { name: department.name },
      ipAddress: getClientIp(request),
    });

    return NextResponse.json(
      { department, message: "Departman oluşturuldu." },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof PlanLimitError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("[Create Department Error]", error);
    return NextResponse.json(
      { error: "Departman oluşturulurken hata oluştu." },
      { status: 500 }
    );
  }
}
