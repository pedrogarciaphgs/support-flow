
import "server-only";

import { prisma } from "@/lib/prisma";

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

export async function consumeLoginAttempt(
  key: string,
): Promise<boolean> {
  const result = await prisma.$queryRaw<{ attempts: number }[]>`
    INSERT INTO "LoginRateLimit" (
      "key",
      "attempts",
      "windowStart",
      "blockedUntil",
      "createdAt",
      "updatedAt"
    )
    VALUES (
      ${key},
      1,
      NOW(),
      NULL,
      NOW(),
      NOW()
    )
    ON CONFLICT ("key") DO UPDATE SET
      "attempts" = CASE
        WHEN "LoginRateLimit"."windowStart"
          <= NOW() - (${WINDOW_MS} * INTERVAL '1 millisecond')
          AND (
            "LoginRateLimit"."blockedUntil" IS NULL
            OR "LoginRateLimit"."blockedUntil" <= NOW()
          )
        THEN 1
        ELSE LEAST("LoginRateLimit"."attempts" + 1, ${MAX_ATTEMPTS + 1})
      END,
      "windowStart" = CASE
        WHEN "LoginRateLimit"."windowStart"
          <= NOW() - (${WINDOW_MS} * INTERVAL '1 millisecond')
          AND (
            "LoginRateLimit"."blockedUntil" IS NULL
            OR "LoginRateLimit"."blockedUntil" <= NOW()
          )
        THEN NOW()
        ELSE "LoginRateLimit"."windowStart"
      END,
      "blockedUntil" = CASE
        WHEN "LoginRateLimit"."blockedUntil" > NOW()
        THEN "LoginRateLimit"."blockedUntil"
        WHEN "LoginRateLimit"."windowStart"
          <= NOW() - (${WINDOW_MS} * INTERVAL '1 millisecond')
        THEN NULL
        WHEN "LoginRateLimit"."attempts" >= ${MAX_ATTEMPTS}
        THEN NOW() + (${WINDOW_MS} * INTERVAL '1 millisecond')
        ELSE NULL
      END,
      "updatedAt" = NOW()
    RETURNING "attempts"
  `;

  return (
    result.length === 1 &&
    result[0].attempts <= MAX_ATTEMPTS
  );
}

export async function resetLoginAttempts(
  key: string,
): Promise<void> {
  await prisma.loginRateLimit.deleteMany({
    where: {
      key,
    },
  });
}

export async function cleanupLoginAttempts(): Promise<number> {
  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const result = await prisma.loginRateLimit.deleteMany({
    where: {
      updatedAt: {
        lt: cutoff,
      },
      OR: [
        { blockedUntil: null },
        { blockedUntil: { lte: new Date() } },
      ],
    },
  });

  return result.count;
}
