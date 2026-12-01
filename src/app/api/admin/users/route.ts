import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { adminUserUpdateSchema } from "@/lib/zod";

async function getOwner() {
  const user = await getCurrentUser();
  if (!user) {
    return {
      user: null,
      response: NextResponse.json({ error: "Authentication required" }, { status: 401 }),
    };
  }
  if (!user.isOwner) {
    return {
      user: null,
      response: NextResponse.json({ error: "Owner access required" }, { status: 403 }),
    };
  }
  return { user, response: null };
}

export async function GET() {
  const auth = await getOwner();
  if (auth.response) return auth.response;

  const users = await prisma.user.findMany({
    take: 200,
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      plan: true,
      createdAt: true,
      accounts: {
        where: { provider: "discord" },
        select: { providerAccountId: true },
      },
    },
  });

  return NextResponse.json({
    users: users.map(({ accounts, ...user }) => ({
      ...user,
      discordId: accounts[0]?.providerAccountId ?? null,
    })),
  });
}

export async function PATCH(request: NextRequest) {
  const auth = await getOwner();
  if (auth.response) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = adminUserUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { userId, ...changes } = parsed.data;
  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true },
  });
  if (!target) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const updatedUser = await prisma.$transaction(async (transaction) => {
    const updated = await transaction.user.update({
      where: { id: userId },
      data: changes,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        plan: true,
      },
    });

    if (updated.role !== "ADMIN" && updated.plan !== "PREMIUM") {
      await transaction.robloxPluginToken.deleteMany({ where: { userId } });
    }

    return updated;
  });

  return NextResponse.json({ user: updatedUser });
}
