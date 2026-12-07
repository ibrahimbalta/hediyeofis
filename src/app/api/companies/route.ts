import { NextRequest, NextResponse } from "next/server";
import { MembershipRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorizedResponse } from "@/lib/session";
import {
  checkRateLimit,
  csrfErrorResponse,
  getClientIp,
  rateLimitResponse,
  slugifyCompanyName,
  verifyCsrfOrigin,
} from "@/lib/security";
import { createCompanySchema } from "@/lib/validators";
import { writeAuditLog } from "@/lib/audit";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  return NextResponse.json({
    companies: user.memberships.map((m) => ({
      ...m.company,
      role: m.role,
      joinedAt: m.joinedAt,
    })),
  });
}

export async function POST(request: NextRequest) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const ip = getClientIp(request);
  const rl = checkRateLimit(`create-company:${user.id}`, 10, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.resetAt);

  try {
    const body = await request.json();
    const parsed = createCompanySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Şirket bilgileri geçersiz." },
        { status: 400 }
      );
    }

    const { name, industry, description } = parsed.data;
    const slug = slugifyCompanyName(name);

    const company = await prisma.company.create({
      data: {
        name,
        slug,
        industry: industry || null,
        description: description || null,
        memberships: {
          create: {
            userId: user.id,
            role: MembershipRole.OWNER,
            isActive: true,
          },
        },
      },
    });

    await writeAuditLog({
      companyId: company.id,
      actorId: user.id,
      action: "COMPANY_CREATED",
      entityType: "Company",
      entityId: company.id,
      metadata: { name: company.name },
      ipAddress: ip,
    });

    return NextResponse.json(
      { company, message: "Şirketiniz başarıyla oluşturuldu." },
      { status: 201 }
    );
  } catch (error) {
    console.error("[Create Company Error]", error);
    return NextResponse.json(
      { error: "Şirket oluşturulurken bir hata oluştu." },
      { status: 500 }
    );
  }
}
