import { InvitationStatus, MembershipRole, NotificationType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { generateSecureToken } from "@/lib/security";
import { sendBrandedEmail } from "@/lib/email";
import { notifyUser } from "@/lib/notifications";
import { writeAuditLog } from "@/lib/audit";

export class InvitationError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string
  ) {
    super(message);
    this.name = "InvitationError";
  }
}

export interface CreateInvitationParams {
  companyId: string;
  actor: { id: string; name: string };
  email: string;
  role: MembershipRole;
  departmentId?: string | null;
  name?: string;
  ipAddress?: string;
  /** Skip plan-limit assertion (caller already checked a batch). */
  skipLimitCheck?: boolean;
}

/**
 * Creates an invitation (and notifies/mails the invitee). Callers must have
 * already verified permissions and plan limits.
 */
export async function createInvitation(params: CreateInvitationParams) {
  const { companyId, actor, email, role, departmentId, name, ipAddress } = params;

  const company = await prisma.company.findUnique({ where: { id: companyId } });
  if (!company) throw new InvitationError(404, "Şirket bulunamadı.");

  if (departmentId) {
    const dept = await prisma.department.findFirst({ where: { id: departmentId, companyId } });
    if (!dept) throw new InvitationError(400, "Seçilen departman bu şirkete ait değil.");
  }

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    const existingMembership = await prisma.membership.findUnique({
      where: { userId_companyId: { userId: existingUser.id, companyId } },
    });
    if (existingMembership?.isActive) {
      throw new InvitationError(409, "Bu e-posta adresi zaten şirketinizin aktif bir üyesidir.");
    }
  }

  const pending = await prisma.invitation.findFirst({
    where: {
      companyId,
      email,
      status: InvitationStatus.PENDING,
      expiresAt: { gt: new Date() },
    },
  });
  if (pending) {
    throw new InvitationError(409, "Bu e-posta adresine zaten bekleyen bir davet gönderilmiş.");
  }

  const token = generateSecureToken(24);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  const invitation = await prisma.invitation.create({
    data: {
      companyId,
      email,
      name: name || null,
      role,
      departmentId: departmentId || null,
      token,
      invitedById: actor.id,
      expiresAt,
    },
  });

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const inviteUrl = `${baseUrl}/davet/${token}`;

  if (existingUser) {
    await notifyUser({
      userId: existingUser.id,
      userEmail: existingUser.email,
      companyId,
      type: NotificationType.INVITATION,
      title: `${company.name} sizi Hediye Ofis'e davet etti!`,
      message: `${actor.name}, sizi ${company.name} şirketinin Hediye Ofis çalışma alanına davet etti.`,
      link: `/davet/${token}`,
      ctaLabel: "Daveti Kabul Et",
    });
  } else {
    await sendBrandedEmail({
      to: email,
      subject: `Hediye Ofis — ${company.name} sizi davet etti!`,
      title: `${company.name} ofis içi hediyeleşmesine davetlisiniz`,
      body: `${actor.name} sizi ${company.name} şirketinin Hediye Ofis hesabına davet etti. Hemen katılıp hediye tercihlerinizi paylaşabilirsiniz.`,
      ctaLabel: "Daveti Kabul Et ve Katıl",
      ctaUrl: inviteUrl,
    });
  }

  await writeAuditLog({
    companyId,
    actorId: actor.id,
    action: "INVITATION_CREATED",
    entityType: "Invitation",
    entityId: invitation.id,
    metadata: { email, role },
    ipAddress,
  });

  return { invitation, inviteUrl };
}
