import { createHash, randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  if (!user.isPremium) {
    return NextResponse.json({
      eligible: false,
      connected: false,
      plan: user.plan,
    });
  }

  const token = await prisma.robloxPluginToken.findUnique({
    where: { userId: user.id },
    select: { tokenPrefix: true },
  });

  return NextResponse.json({
    eligible: true,
    connected: Boolean(token),
    tokenPrefix: token?.tokenPrefix ?? null,
  });
}

export async function POST() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  if (!user.isPremium) {
    return NextResponse.json(
      { error: "The Roblox Studio plugin requires Premium or Admin access." },
      { status: 403 }
    );
  }

  const rawToken = `nxd_${randomBytes(32).toString("base64url")}`;
  const tokenHash = createHash("sha256").update(rawToken).digest("hex");

  await prisma.robloxPluginToken.upsert({
    where: { userId: user.id },
    create: {
      userId: user.id,
      tokenHash,
      tokenPrefix: rawToken.slice(0, 12),
    },
    update: {
      tokenHash,
      tokenPrefix: rawToken.slice(0, 12),
      createdAt: new Date(),
      lastUsedAt: null,
    },
  });

  return NextResponse.json({ token: rawToken }, { status: 201 });
}

export async function DELETE() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  await prisma.robloxPluginToken.deleteMany({ where: { userId: user.id } });
  return NextResponse.json({ connected: false });
}
