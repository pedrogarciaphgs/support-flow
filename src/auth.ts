
import { createHash } from "node:crypto";
import { isIP } from "node:net";
import { compare } from "bcryptjs";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import {
  consumeLoginAttempt,
  resetLoginAttempts,
} from "@/lib/rate-limit";

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().max(254).email(),
  password: z.string().min(1).refine(
    (password) => Buffer.byteLength(password, "utf8") <= 72,
    {
      message: "Senha inválida.",
    },
  ),
});

function createRateLimitKey(type: string, value: string) {
  const hash = createHash("sha256")
    .update(value)
    .digest("hex");

  return `login:${type}:${hash}`;
}

function getClientIp(request: Request): string | null {
  const trustedHeader = process.env.TRUSTED_IP_HEADER;

  if (!trustedHeader) {
    return null;
  }

  const ip = request.headers.get(trustedHeader)?.trim();

  if (!ip || !isIP(ip)) {
    return null;
  }

  return ip;
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: {
    strategy: "jwt",
  },

  pages: {
    signIn: "/login",
  },

  providers: [
    Credentials({
      credentials: {
        email: {
          label: "Email",
          type: "email",
        },
        password: {
          label: "Senha",
          type: "password",
        },
      },

      async authorize(credentials, request) {
        const ip = getClientIp(request);

        if (ip) {
          const ipKey = createRateLimitKey("ip", ip);

          const ipAllowed = await consumeLoginAttempt(ipKey);

          if (!ipAllowed) {
            return null;
          }
        }

        const parsedCredentials = loginSchema.safeParse(credentials);

        if (!parsedCredentials.success) {
          return null;
        }

        const { email, password } = parsedCredentials.data;

        const accountKey = createRateLimitKey("account", email);

        const accountAllowed =
          await consumeLoginAttempt(accountKey);

        if (!accountAllowed) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: {
            email,
          },
        });

        if (!user || !user.isActive) {
          return null;
        }

        const passwordMatches = await compare(
          password,
          user.password,
        );

        if (!passwordMatches) {
          return null;
        }

        await resetLoginAttempts(accountKey);

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],

  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }

      return token;
    },

    async session({ session, token }) {
      if (!session.user) {
        return session;
      }

      if (!token.id) {
        session.user.id = "";
        session.user.role = "USER";
        session.user.name = "";
        session.user.email = "";

        return session;
      }

      const user = await prisma.user.findUnique({
        where: {
          id: token.id as string,
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
        },
      });

      if (!user || !user.isActive) {
        session.user.id = "";
        session.user.role = "USER";
        session.user.name = "";
        session.user.email = "";

        return session;
      }

      session.user.id = user.id;
      session.user.name = user.name;
      session.user.email = user.email;
      session.user.role = user.role;

      return session;
    },
  },
});
