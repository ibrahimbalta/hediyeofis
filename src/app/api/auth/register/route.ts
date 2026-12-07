import { NextRequest, NextResponse } from "next/server";
import { InvitationStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  checkRateLimit,
  csrfErrorResponse,
  getClientIp,
  hashPassword,
  rateLimitResponse,
  verifyCsrfOrigin,
} from "@/lib/security";
import { registerSchema } from "@/lib/validators";
import { writeAuditLog } from "@/lib/audit";
import { assertCanActivateMember, PlanLimitError } from "@/modules/billing/plans";

export async function POST(request: NextRequest) {
  if (!verifyCsrfOrigin(request)) {
    return csrfErrorResponse();
  }

  const ip = getClientIp(request);
  const rl = checkRateLimit(`register:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return rateLimitResponse(rl.resetAt);
  }

  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Form verileri geçersiz.",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { name, email, password, department, jobTitle, inviteToken } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "Bu e-posta adresi ile kayıtlı bir hesap zaten mevcut." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);

    // Check if first user in the system (optionally keep as USER; system admin can be promoted via seed/env)
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        department: department || null,
        jobTitle: jobTitle || null,
        kvkkConsentAt: new Date(),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    let joinedCompanyId: string | null = null;
    let inviteWarning: string | null = null;

    // If registered via an invitation link, automatically accept it if valid & within plan limit
    if (inviteToken) {
      const invitation = await prisma.invitation.findUnique({
        where: { token: inviteToken },
      });

      if (
        invitation &&
        invitation.status === InvitationStatus.PENDING &&
        invitation.expiresAt > new Date() &&
        invitation.email.toLowerCase() === email.toLowerCase()
      ) {
        try {
          await assertCanActivateMember(invitation.companyId);
          await prisma.$transaction([
            prisma.membership.upsert({
              where: {
                userId_companyId: {
                  userId: user.id,
                  companyId: invitation.companyId,
                },
              },
              create: {
                userId: user.id,
                companyId: invitation.companyId,
                role: invitation.role,
                departmentId: invitation.departmentId,
                isActive: true,
              },
              update: {
                role: invitation.role,
                ...(invitation.departmentId ? { departmentId: invitation.departmentId } : {}),
                isActive: true,
              },
            }),
            prisma.invitation.update({
              where: { id: invitation.id },
              data: {
                status: InvitationStatus.ACCEPTED,
                acceptedAt: new Date(),
              },
            }),
          ]);
          joinedCompanyId = invitation.companyId;
        } catch (err) {
          if (err instanceof PlanLimitError) {
            inviteWarning = err.message;
          } else {
            throw err;
          }
        }
      }
    }

    await writeAuditLog({
      companyId: joinedCompanyId,
      actorId: user.id,
      action: "USER_REGISTERED",
      entityType: "User",
      entityId: user.id,
      metadata: { viaInvite: Boolean(joinedCompanyId) },
      ipAddress: ip,
    });

    return NextResponse.json(
      {
        user,
        joinedCompanyId,
        inviteWarning,
        message: inviteWarning
          ? `Hesabınız oluşturuldu ancak şirkete katılınamadı: ${inviteWarning}`
          : "Hesabınız başarıyla oluşturuldu.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[Register Error]", error);
    return NextResponse.json(
      { error: "Kayıt sırasında beklenmeyen bir hata oluştu." },
      { status: 500 }
    );
  }
}
