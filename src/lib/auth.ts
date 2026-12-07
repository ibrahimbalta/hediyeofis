import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "./prisma";
import { checkRateLimit, verifyPassword } from "./security";
import { loginSchema } from "./validators";
import { writeAuditLog } from "./audit";

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60, // 7 gün
  },
  pages: {
    signIn: "/giris",
  },
  providers: [
    Credentials({
      name: "Hediye Ofis Hesabı",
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
  ],
  callbacks: {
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
