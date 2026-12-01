import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { getCurrentUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { testimonialSchema } from "@/lib/zod";

export async function GET() {
  const [testimonials, user] = await Promise.all([
    prisma.testimonial.findMany({
      take: 6,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { name: true } } },
    }),
    getCurrentUser(),
  ]);

  const myTestimonial = user
    ? await prisma.testimonial.findUnique({
        where: { userId: user.id },
        select: { id: true },
      })
    : null;

  return NextResponse.json({
    testimonials: testimonials.map((testimonial) => ({
      id: testimonial.id,
      name: testimonial.user.name ?? "Membre NexDesk",
      role: testimonial.role,
      content: testimonial.content,
      rating: testimonial.rating,
      createdAt: testimonial.createdAt,
    })),
    canReview: Boolean(user && !myTestimonial),
    isAuthenticated: Boolean(user),
  });
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Connecte-toi pour laisser un avis." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corps JSON invalide." }, { status: 400 });
  }

  const parsed = testimonialSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const existing = await prisma.testimonial.findUnique({
    where: { userId: user.id },
    select: { id: true },
  });
  if (existing) {
    return NextResponse.json(
      { error: "Tu as déjà envoyé ton avis. Un seul avis est autorisé par compte." },
      { status: 409 }
    );
  }

  let testimonial;
  try {
    testimonial = await prisma.testimonial.create({
      data: {
        userId: user.id,
        content: parsed.data.content,
        rating: parsed.data.rating,
        role: parsed.data.role || null,
      },
      include: { user: { select: { name: true } } },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "Tu as déjà envoyé ton avis. Un seul avis est autorisé par compte." },
        { status: 409 }
      );
    }
    throw error;
  }

  return NextResponse.json(
    {
      testimonial: {
        id: testimonial.id,
        name: testimonial.user.name ?? "Membre NexDesk",
        role: testimonial.role,
        content: testimonial.content,
        rating: testimonial.rating,
        createdAt: testimonial.createdAt,
      },
    },
    { status: 201 }
  );
}
