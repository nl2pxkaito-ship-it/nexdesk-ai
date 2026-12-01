import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { getUserAccess } from "@/lib/user-access";
import { supportTicketSchema } from "@/lib/zod";
import {
  translateDashboard,
  type DashboardLanguage,
} from "@/lib/dashboard-translations";

function notificationLanguage(language: string | undefined): DashboardLanguage {
  switch (language) {
    case "fr":
    case "es":
    case "de":
    case "ar":
      return language;
    default:
      return "en";
  }
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const tickets = await prisma.supportTicket.findMany({
    where: user.isAdmin ? {} : { userId: user.id },
    orderBy: { updatedAt: "desc" },
    include: {
      user: { select: { id: true, name: true, email: true } },
      messages: {
        orderBy: { createdAt: "asc" },
        include: {
          sender: { select: { id: true, name: true } },
        },
      },
    },
  });

  return NextResponse.json({ tickets });
}

export async function POST(request: NextRequest) {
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

  const parsed = supportTicketSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const candidates = await prisma.user.findMany({
    where: {
      id: { not: user.id },
      OR: [
        { role: "ADMIN" },
        { accounts: { some: { provider: "discord" } } },
      ],
    },
    select: {
      id: true,
      role: true,
      plan: true,
      accounts: {
        where: { provider: "discord" },
        select: { providerAccountId: true },
      },
      settings: { select: { language: true } },
    },
  });
  const admins = candidates.filter((candidate) => getUserAccess(candidate).isAdmin);

  const ticket = await prisma.$transaction(async (transaction) => {
    const createdTicket = await transaction.supportTicket.create({
      data: {
        userId: user.id,
        subject: parsed.data.subject,
        priority: parsed.data.priority,
        messages: {
          create: {
            senderId: user.id,
            content: parsed.data.message,
            isStaff: user.isAdmin,
          },
        },
      },
      select: { id: true },
    });

    if (admins.length > 0) {
      await transaction.notification.createMany({
        data: admins.map((admin) => ({
          userId: admin.id,
          title: translateDashboard(
            notificationLanguage(admin.settings?.language),
            "newSupportTicketNotification"
          ),
          content: `${user.name ?? user.email ?? "A user"}: ${parsed.data.subject}`,
          type: "support_ticket",
        })),
      });
    }

    return createdTicket;
  });

  return NextResponse.json({ ticket }, { status: 201 });
}
