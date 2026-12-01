import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, getProfileImageUrl } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { profileUpdateSchema } from "@/lib/zod";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  return NextResponse.json({
    profile: {
      id: user.id,
      name: user.name,
      email: user.email,
      image: getProfileImageUrl(user.image),
      role: user.role,
      plan: user.plan,
      isPremium: user.isPremium,
      isAdmin: user.isAdmin,
    },
  });
}

export async function PATCH(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corps JSON invalide." }, { status: 400 });
  }

  const parsed = profileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Le nom doit contenir entre 2 et 60 caractères." },
      { status: 400 }
    );
  }

  const updatedUser = await prisma.user.update({
    where: { id: user.id },
    data: { name: parsed.data.name },
    select: { id: true, name: true, email: true, image: true, role: true, plan: true },
  });

  return NextResponse.json({
    profile: {
      ...updatedUser,
      image: getProfileImageUrl(updatedUser.image),
      isPremium: user.isPremium,
      isAdmin: user.isAdmin,
    },
  });
}
