import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import MicrosoftEntraID from "next-auth/providers/microsoft-entra-id";
import { GlobalRole } from "@prisma/client";
import { prisma } from "./prisma";
import {
  checkRateLimit,
  generateSecureToken,
  hashPassword,
  verifyPassword,
} from "./security";
import { loginSchema } from "./validators";
import { writeAuditLog } from "./audit";
import { verifyMagicLinkToken } from "./magic-link";

export function isGoogleAuthConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim()
  );
}

export function isMicrosoftAuthConfigured(): boolean {
  const clientId =
    process.env.MICROSOFT_CLIENT_ID?.trim() || process.env.AUTH_MICROSOFT_ENTRA_ID_ID?.trim();
  const clientSecret =
    process.env.MICROSOFT_CLIENT_SECRET?.trim() ||
    process.env.AUTH_MICROSOFT_ENTRA_ID_SECRET?.trim();
  return Boolean(clientId && clientSecret);
}

function isConfiguredSuperAdminEmail(email: string): boolean {
  const raw = process.env.SUPER_ADMIN_EMAILS || "";
  if (!raw.trim()) return false;
  return raw
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean)
    .includes(email.trim().toLowerCase());
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60, // 7 gün
  },
  pages: {
    signIn: "/giris",
  },
  providers: [
    ...(isGoogleAuthConfigured()
      ? [
          Google({
            clientId: process.env.GOOGLE_CLIENT_ID!.trim(),
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!.trim(),
          }),
        ]
      : []),
    ...(isMicrosoftAuthConfigured()
      ? [
          MicrosoftEntraID({
            clientId: (
              process.env.MICROSOFT_CLIENT_ID ||
              process.env.AUTH_MICROSOFT_ENTRA_ID_ID
            )!.trim(),
            clientSecret: (
              process.env.MICROSOFT_CLIENT_SECRET ||
              process.env.AUTH_MICROSOFT_ENTRA_ID_SECRET
            )!.trim(),
            issuer:
              process.env.AUTH_MICROSOFT_ENTRA_ID_ISSUER?.trim() ||
              `https://login.microsoftonline.com/${(process.env.MICROSOFT_TENANT_ID || "common").trim()}/v2.0`,
          }),
        ]
      : []),
    Credentials({
      name: "Surprillo Hesabı",
      credentials: {
        email: { label: "E-posta", type: "email" },
        password: { label: "Parola", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) {
          return null;
        }

        const { email, password } = parsed.data;

        // Brute-force protection: max 10 login attempts per 15 min per email
        const rl = checkRateLimit(`login:${email}`, 10, 15 * 60_000);
        if (!rl.allowed) {
          await writeAuditLog({
            action: "AUTH_LOGIN_RATE_LIMITED",
            entityType: "User",
            metadata: { email },
          });
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email },
        });

        if (!user || user.deletedAt) {
          return null;
        }

        const valid = await verifyPassword(password, user.passwordHash);
        if (!valid) {
          await writeAuditLog({
            actorId: user.id,
            action: "AUTH_LOGIN_FAILED",
            entityType: "User",
            entityId: user.id,
            metadata: { reason: "invalid_password" },
          });
          return null;
        }

        await writeAuditLog({
          actorId: user.id,
          action: "AUTH_LOGIN_SUCCESS",
          entityType: "User",
          entityId: user.id,
        });

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        };
      },
    }),
    Credentials({
      id: "magic-link",
      name: "Surprillo Magic Link",
      credentials: {
        token: { label: "Token", type: "text" },
      },
      async authorize(credentials) {
        const rawToken = typeof credentials?.token === "string" ? credentials.token.trim() : "";
        if (!rawToken) return null;

        const verified = verifyMagicLinkToken(rawToken);
        if (!verified) return null;

        const rl = checkRateLimit(`magic-redeem:${verified.userId}`, 10, 15 * 60_000);
        if (!rl.allowed) return null;

        const user = await prisma.user.findUnique({
          where: { id: verified.userId },
        });
        if (!user || user.deletedAt || user.email.toLowerCase() !== verified.email) {
          return null;
        }

        await writeAuditLog({
          actorId: user.id,
          action: "AUTH_MAGIC_LINK_LOGIN",
          entityType: "User",
          entityId: user.id,
        });

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      const provider = account?.provider;
      if (provider !== "google" && provider !== "microsoft-entra-id") {
        return true;
      }

      const rawEmail = user.email?.trim().toLowerCase();
      const emailVerified = (profile as { email_verified?: boolean } | undefined)?.email_verified;
      if (!rawEmail || (provider === "google" && emailVerified === false)) {
        return false;
      }

      const providerTag = provider === "microsoft-entra-id" ? "MICROSOFT" : "GOOGLE";

      let dbUser = await prisma.user.findUnique({ where: { email: rawEmail } });
      if (dbUser) {
        if (dbUser.deletedAt) {
          return false;
        }
        if (!dbUser.avatarUrl && user.image) {
          dbUser = await prisma.user.update({
            where: { id: dbUser.id },
            data: { avatarUrl: user.image },
          });
        }
        await writeAuditLog({
          actorId: dbUser.id,
          action: `AUTH_${providerTag}_LOGIN`,
          entityType: "User",
          entityId: dbUser.id,
        });
      } else {
        const randomHash = await hashPassword(generateSecureToken(32));
        dbUser = await prisma.user.create({
          data: {
            email: rawEmail,
            name: user.name?.trim() || rawEmail.split("@")[0],
            passwordHash: randomHash,
            avatarUrl: user.image ?? null,
            role: isConfiguredSuperAdminEmail(rawEmail)
              ? GlobalRole.SYSTEM_ADMIN
              : GlobalRole.USER,
            kvkkConsentAt: new Date(),
          },
        });
        await writeAuditLog({
          actorId: dbUser.id,
          action: `AUTH_${providerTag}_REGISTER`,
          entityType: "User",
          entityId: dbUser.id,
        });
      }

      user.id = dbUser.id;
      (user as { role?: string }).role = dbUser.role;
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role ?? "USER";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.id) {
        session.user.id = token.id as string;
        (session.user as { role?: string }).role = (token.role as string) ?? "USER";
      }
      return session;
    },
  },
});
