import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { supportTicketStatusSchema } from "@/lib/zod";

type RouteContext = {
  params: Promise<{ ticketId: string }>;
};

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  if (!user.isAdmin) {
    return NextResponse.json({ error: "Administrator access required" }, { status: 403 });
  }

  const { ticketId } = await params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = supportTicketStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const ticket = await prisma.supportTicket.update({
    where: { id: ticketId },
    data: { status: parsed.data.status },
    select: { id: true, status: true, updatedAt: true },
  });

  return NextResponse.json({ ticket });
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { ticketId } = await params;
  const result = await prisma.supportTicket.deleteMany({
    where: user.isAdmin
      ? { id: ticketId }
      : { id: ticketId, userId: user.id },
  });

  if (result.count === 0) {
    return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
