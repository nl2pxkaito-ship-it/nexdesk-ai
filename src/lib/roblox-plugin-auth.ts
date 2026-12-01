import { createHash } from "crypto";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserAccess } from "@/lib/user-access";

export async function authenticateRobloxPlugin(request: NextRequest) {
  const authorization = request.headers.get("authorization");
  const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) return { status: "unauthorized" } as const;

  const tokenHash = createHash("sha256").update(token).digest("hex");
  const savedToken = await prisma.robloxPluginToken.findUnique({
    where: { tokenHash },
    select: {
      id: true,
      userId: true,
      user: {
        select: {
          role: true,
          plan: true,
          accounts: {
            where: { provider: "discord" },
            select: { providerAccountId: true },
          },
        },
      },
    },
  });
  if (!savedToken) return { status: "unauthorized" } as const;
  if (!getUserAccess(savedToken.user).isPremium) {
    return { status: "premium_required" } as const;
  }

  const now = new Date();
  const update = await prisma.robloxPluginToken.updateMany({
    where: {
      id: savedToken.id,
      OR: [
        { lastUsedAt: null },
        { lastUsedAt: { lt: new Date(now.getTime() - 5000) } },
      ],
    },
    data: { lastUsedAt: now },
  });

  if (update.count === 0) return { status: "rate_limited" } as const;
  return { status: "ok", userId: savedToken.userId } as const;
}
