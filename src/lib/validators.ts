import { z } from "zod";

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Ad soyad en az 2 karakter olmalıdır.")
    .max(80, "Ad soyad en fazla 80 karakter olabilir."),
  email: z.string().trim().toLowerCase().email("Geçerli bir e-posta adresi girin."),
  password: z
    .string()
    .min(8, "Parola en az 8 karakter olmalıdır.")
    .max(100, "Parola en fazla 100 karakter olabilir."),
  department: z.string().trim().max(80).optional(),
  jobTitle: z.string().trim().max(80).optional(),
  kvkkConsent: z
    .boolean()
    .refine((v) => v === true, "Devam etmek için KVKK aydınlatma metnini onaylamalısınız."),
  inviteToken: z.string().trim().optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Geçerli bir e-posta adresi girin."),
  password: z.string().min(1, "Parola zorunludur."),
});

export const createCompanySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Şirket adı en az 2 karakter olmalıdır.")
    .max(100, "Şirket adı en fazla 100 karakter olabilir."),
  industry: z.string().trim().max(80).optional(),
  description: z.string().trim().max(500).optional(),
});

export const MEMBERSHIP_ROLES = [
  "OWNER",
  "ADMIN",
  "HR_MANAGER",
  "EVENT_MANAGER",
  "DEPARTMENT_MANAGER",
  "EMPLOYEE",
] as const;

export const EVENT_TYPES = [
  "SECRET_SANTA",
  "BIRTHDAY",
  "NEW_YEAR",
  "HOLIDAY",
  "APPRECIATION",
  "WELCOME",
  "TEAM_SURPRISE",
  "SPECIAL_DAY",
  "FREE_EXCHANGE",
] as const;

export const createInvitationSchema = z.object({
  email: z.string().trim().toLowerCase().email("Geçerli bir e-posta adresi girin."),
  role: z.enum(MEMBERSHIP_ROLES).default("EMPLOYEE"),
  departmentId: z.string().trim().min(1).optional().nullable(),
  name: z.string().trim().max(80).optional(),
});

/** Shared (wizard + server) event field shape. All fields required — no hidden defaults. */
export const eventFormShape = {
  type: z.enum(EVENT_TYPES),
  title: z
    .string()
    .trim()
    .min(3, "Etkinlik adı en az 3 karakter olmalıdır.")
    .max(120, "Etkinlik adı en fazla 120 karakter olabilir."),
  description: z.string().trim().max(1000, "Açıklama en fazla 1000 karakter olabilir."),
  eventDate: z.string().min(1, "Etkinlik tarihi zorunludur."),
  drawDate: z.string().min(1, "Çekiliş tarihi zorunludur."),
  joinDeadline: z.string().min(1, "Katılım son tarihi zorunludur."),
  scope: z.enum(["COMPANY", "DEPARTMENTS"]),
  departmentIds: z.array(z.string()),
  autoEnrollAll: z.boolean(),
  minBudget: z.number({ error: "Minimum bütçe geçerli bir sayı olmalıdır." }).int("Bütçe tam sayı olmalıdır.").min(0, "Minimum bütçe 0 veya daha büyük olmalıdır."),
  maxBudget: z.number({ error: "Maksimum bütçe geçerli bir sayı olmalıdır." }).int("Bütçe tam sayı olmalıdır.").min(1, "Maksimum bütçe en az 1 olmalıdır."),
  matchingMode: z.enum(["ANY", "CROSS_DEPARTMENT", "SAME_DEPARTMENT"]),
  avoidRepeats: z.boolean(),
  messagingEnabled: z.boolean(),
  communityEnabled: z.boolean(),
  recurrence: z.enum(["NONE", "MONTHLY", "YEARLY"]),
};

type EventDatesLike = {
  joinDeadline: string;
  drawDate: string;
  eventDate: string;
  minBudget: number;
  maxBudget: number;
  scope: "COMPANY" | "DEPARTMENTS";
  departmentIds: string[];
};

function refineEvent<T extends z.ZodType<EventDatesLike>>(schema: T) {
  return schema
    .refine((d) => d.maxBudget >= d.minBudget, {
      message: "Maksimum bütçe minimum bütçeden küçük olamaz.",
      path: ["maxBudget"],
    })
    .refine(
      (d) => {
        const j = new Date(d.joinDeadline).getTime();
        const dr = new Date(d.drawDate).getTime();
        const ev = new Date(d.eventDate).getTime();
        if ([j, dr, ev].some((n) => Number.isNaN(n))) return true; // date validity checked server-side
        return j <= dr;
      },
      { message: "Katılım son tarihi çekiliş tarihinden sonra olamaz.", path: ["joinDeadline"] }
    )
    .refine(
      (d) => {
        const dr = new Date(d.drawDate).getTime();
        const ev = new Date(d.eventDate).getTime();
        if ([dr, ev].some((n) => Number.isNaN(n))) return true;
        return dr <= ev;
      },
      { message: "Çekiliş tarihi hediye teslim gününden sonra olamaz.", path: ["drawDate"] }
    )
    .refine((d) => d.scope !== "DEPARTMENTS" || d.departmentIds.length > 0, {
      message: "Departman kapsamlı etkinlik için en az bir departman seçin.",
      path: ["departmentIds"],
    });
}

export const eventFormSchema = refineEvent(z.object(eventFormShape));

export const createEventSchema = refineEvent(
  z.object({
    ...eventFormShape,
    type: eventFormShape.type.default("SECRET_SANTA"),
    description: eventFormShape.description.optional().default(""),
    scope: eventFormShape.scope.default("COMPANY"),
    departmentIds: eventFormShape.departmentIds.default([]),
    autoEnrollAll: eventFormShape.autoEnrollAll.default(false),
    matchingMode: eventFormShape.matchingMode.default("ANY"),
    avoidRepeats: eventFormShape.avoidRepeats.default(true),
    messagingEnabled: eventFormShape.messagingEnabled.default(true),
    communityEnabled: eventFormShape.communityEnabled.default(false),
    recurrence: eventFormShape.recurrence.default("NONE"),
    currency: z.string().trim().default("TRY"),
    companyId: z.string().optional(),
  })
);

export type EventFormValues = z.infer<typeof eventFormSchema>;

export const wishlistSchema = z.object({
  hobbies: z.string().trim().max(500).optional().default(""),
  interests: z.string().trim().max(500).optional().default(""),
  favoriteColors: z.string().trim().max(300).optional().default(""),
  desiredGifts: z.string().trim().max(800).optional().default(""),
  dislikedGifts: z.string().trim().max(800).optional().default(""),
  giftNote: z.string().trim().max(1000).optional().default(""),
});

export const exclusionSchema = z
  .object({
    giverId: z.string().min(1, "Hediye verecek çalışan seçilmelidir."),
    excludedReceiverId: z.string().min(1, "Yasaklı kişi seçilmelidir."),
    reason: z.string().trim().max(200).optional(),
  })
  .refine((data) => data.giverId !== data.excludedReceiverId, {
    message: "Bir çalışan zaten kendisiyle eşleşmez.",
    path: ["excludedReceiverId"],
  });

export const profileUpdateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Ad soyad en az 2 karakter olmalıdır.")
    .max(80, "Ad soyad en fazla 80 karakter olabilir."),
  department: z.string().trim().max(80).optional().default(""),
  jobTitle: z.string().trim().max(80).optional().default(""),
});

export const assignmentUpdateSchema = z.object({
  giftNote: z.string().trim().max(1000).optional(),
  giftDelivered: z.boolean().optional(),
  deliveryStatus: z.enum(["PREPARING", "PURCHASED", "WRAPPED", "DELIVERED"]).optional(),
  markRevealed: z.boolean().optional(),
});
