import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { userSettingsSchema } from "@/lib/zod";

const settingsSelect = {
  language: true,
  theme: true,
  emailNotif: true,
  pushNotif: true,
  backgroundImage: true,
} as const;

function serializeSettings<T extends { backgroundImage: string | null }>(settings: T) {
  const { backgroundImage, ...publicSettings } = settings;
  return { ...publicSettings, hasBackground: Boolean(backgroundImage) };
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const settings = await prisma.settings.upsert({
    where: { userId: user.id },
    create: { userId: user.id },
    update: {},
    select: settingsSelect,
  });

  return NextResponse.json({
    settings: serializeSettings(settings),
    isPremium: user.isPremium,
  });
}

export async function PUT(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = userSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const settings = await prisma.settings.upsert({
    where: { userId: user.id },
    create: { userId: user.id, ...parsed.data },
    update: parsed.data,
    select: settingsSelect,
  });

  return NextResponse.json({
    settings: serializeSettings(settings),
    isPremium: user.isPremium,
  });
}

export async function PATCH(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid settings update" }, { status: 400 });
  }
  const bodyRecord = body as Record<string, unknown>;
  const hasLanguage = Object.prototype.hasOwnProperty.call(bodyRecord, "language");
  const hasTheme = Object.prototype.hasOwnProperty.call(bodyRecord, "theme");
  if (Object.keys(bodyRecord).length !== 1 || hasLanguage === hasTheme) {
    return NextResponse.json({ error: "Invalid settings update" }, { status: 400 });
  }

  let settings;
  if (hasLanguage) {
    const parsed = userSettingsSchema.shape.language.safeParse(bodyRecord.language);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }
    settings = await prisma.settings.upsert({
      where: { userId: user.id },
      create: { userId: user.id, language: parsed.data },
      update: { language: parsed.data },
      select: settingsSelect,
    });
  } else {
    const parsed = userSettingsSchema.shape.theme.safeParse(bodyRecord.theme);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }
    settings = await prisma.settings.upsert({
      where: { userId: user.id },
      create: { userId: user.id, theme: parsed.data },
      update: { theme: parsed.data },
      select: settingsSelect,
    });
  }

  return NextResponse.json({
    settings: serializeSettings(settings),
    isPremium: user.isPremium,
  });
}
