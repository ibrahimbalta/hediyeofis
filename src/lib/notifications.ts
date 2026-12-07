import { NotificationType } from "@prisma/client";
import { prisma } from "./prisma";
import { sendBrandedEmail } from "./email";
import { sendPushToUser } from "./push";

export interface CreateNotificationInput {
  userId: string;
  userEmail?: string;
  companyId?: string | null;
  eventId?: string | null;
  type: NotificationType;
  title: string;
  message: string;
  link?: string | null;
  sendEmail?: boolean;
  ctaLabel?: string;
}

export async function notifyUser(input: CreateNotificationInput): Promise<void> {
  let emailSent = false;
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  if (input.sendEmail !== false) {
    let targetEmail = input.userEmail;
    if (!targetEmail) {
      const user = await prisma.user.findUnique({
        where: { id: input.userId },
        select: { email: true },
      });
      targetEmail = user?.email;
    }

    if (targetEmail) {
      emailSent = await sendBrandedEmail({
        to: targetEmail,
        subject: `Hediye Ofis — ${input.title}`,
        title: input.title,
        body: input.message,
        ctaLabel: input.ctaLabel ?? "Hediye Ofis'te Görüntüle",
        ctaUrl: input.link ? `${baseUrl}${input.link}` : baseUrl,
      });
    }
  }

  await prisma.notification.create({
    data: {
      userId: input.userId,
      companyId: input.companyId ?? null,
      eventId: input.eventId ?? null,
      type: input.type,
      title: input.title,
      message: input.message,
      link: input.link ?? null,
      emailSent,
    },
  });

  await sendPushToUser(input.userId, {
    title: input.title,
    body: input.message,
    url: input.link ?? "/bildirimler",
  }).catch(() => undefined);
}

export async function notifyManyUsers(
  inputs: CreateNotificationInput[]
): Promise<void> {
  await Promise.allSettled(inputs.map((item) => notifyUser(item)));
}
