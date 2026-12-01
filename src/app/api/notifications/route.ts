import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const where = { userId: user.id };
  const unreadCount = await prisma.notification.count({
    where: { ...where, read: false },
  });

  if (request.nextUrl.searchParams.get("summary") === "1") {
    return NextResponse.json({ unreadCount });
  }

  const notifications = await prisma.notification.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      title: true,
      content: true,
      read: true,
      type: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ notifications, unreadCount });
}

export async function PATCH() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const result = await prisma.notification.updateMany({
    where: { userId: user.id, read: false },
    data: { read: true },
  });

  return NextResponse.json({ updated: result.count });
}
