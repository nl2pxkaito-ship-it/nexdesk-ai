import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/current-user";
import {
  getProfileImageStorage,
  getProfileImageType,
  isProfileImageContentType,
  PROFILE_IMAGE_BUCKET,
  PROFILE_IMAGE_FORMATS,
} from "@/lib/profile-image-storage";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const bucket = PROFILE_IMAGE_BUCKET;
const maxBackgroundBytes = 5 * 1024 * 1024;

function getOwnedBackgroundKey(backgroundImage: string | null, userId: string) {
  const imagePrefix = `neon-background:${bucket}/backgrounds/${userId}/`;
  if (!backgroundImage?.startsWith(imagePrefix)) return null;
  return backgroundImage.slice("neon-background:".length);
}

async function getBackgroundReference(userId: string) {
  const settings = await prisma.settings.findUnique({
    where: { userId },
    select: { backgroundImage: true },
  });
  return settings?.backgroundImage ?? null;
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const key = getOwnedBackgroundKey(await getBackgroundReference(user.id), user.id);
  if (!key) {
    return NextResponse.json({ error: "Aucune image de fond enregistrée." }, { status: 404 });
  }

  const storage = getProfileImageStorage();
  if (!storage) {
    return NextResponse.json(
      { error: "Le stockage des images n’est pas configuré." },
      { status: 503 },
    );
  }

  try {
    const object = await storage.client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
    const bytes = await object.Body?.transformToByteArray();
    if (!bytes || !isProfileImageContentType(object.ContentType)) {
      return NextResponse.json({ error: "L’image de fond est indisponible." }, { status: 404 });
    }

    return new Response(Buffer.from(bytes), {
      headers: {
        "Cache-Control": "private, no-store",
        "Content-Type": object.ContentType,
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (caught) {
    console.error("[Profile background] Download failed", {
      userId: user.id,
      detail: caught instanceof Error ? caught.message : "Unknown storage error",
    });
    return NextResponse.json({ error: "Impossible de charger l’image de fond." }, { status: 502 });
  } finally {
    storage.client.destroy();
  }
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!user.isPremium) {
    return NextResponse.json(
      { error: "Premium is required to set a background image." },
      { status: 403 },
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Formulaire d’image invalide." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Sélectionne une image à envoyer." }, { status: 400 });
  }
  if (file.size === 0 || file.size > maxBackgroundBytes) {
    return NextResponse.json({ error: "L’image ne doit pas dépasser 5 Mo." }, { status: 400 });
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const contentType = getProfileImageType(bytes);
  if (!contentType) {
    return NextResponse.json({ error: "Formats acceptés : JPEG, PNG ou WebP." }, { status: 400 });
  }

  const oldKey = getOwnedBackgroundKey(await getBackgroundReference(user.id), user.id);
  const storage = getProfileImageStorage();
  if (!storage) {
    return NextResponse.json(
      { error: "Le stockage des images n’est pas configuré sur le serveur." },
      { status: 503 },
    );
  }
  const key = `${bucket}/backgrounds/${user.id}/${randomUUID()}.${PROFILE_IMAGE_FORMATS[contentType]}`;
  const backgroundImage = `neon-background:${key}`;
  let uploaded = false;
  let cleanupWarning = false;

  try {
    await storage.client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: bytes,
        ContentType: contentType,
        CacheControl: "private, no-store",
      }),
    );
    uploaded = true;

    await prisma.settings.upsert({
      where: { userId: user.id },
      create: { userId: user.id, backgroundImage },
      update: { backgroundImage },
    });

    if (oldKey) {
      try {
        await storage.client.send(new DeleteObjectCommand({ Bucket: bucket, Key: oldKey }));
      } catch (caught) {
        cleanupWarning = true;
        console.error("[Profile background] Could not delete previous background", {
          userId: user.id,
          detail: caught instanceof Error ? caught.message : "Unknown storage error",
        });
      }
    }

    return NextResponse.json({
      hasBackground: true,
      warning: cleanupWarning
        ? "L’image est enregistrée, mais l’ancienne n’a pas pu être supprimée."
        : undefined,
    });
  } catch (caught) {
    if (uploaded) {
      try {
        await storage.client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
      } catch (cleanupError) {
        console.error("[Profile background] Could not clean up failed upload", {
          userId: user.id,
          detail: cleanupError instanceof Error ? cleanupError.message : "Unknown storage error",
        });
      }
    }
    console.error("[Profile background] Upload failed", {
      userId: user.id,
      detail: caught instanceof Error ? caught.message : "Unknown storage error",
    });
    return NextResponse.json(
      { error: "Impossible d’enregistrer l’image. Vérifie la configuration du stockage." },
      { status: 500 },
    );
  } finally {
    storage.client.destroy();
  }
}

export async function DELETE() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const oldKey = getOwnedBackgroundKey(await getBackgroundReference(user.id), user.id);
  if (!oldKey) return NextResponse.json({ hasBackground: false });

  try {
    await prisma.settings.update({
      where: { userId: user.id },
      data: { backgroundImage: null },
    });
  } catch (caught) {
    console.error("[Profile background] Could not remove background setting", {
      userId: user.id,
      detail: caught instanceof Error ? caught.message : "Unknown database error",
    });
    return NextResponse.json(
      { error: "Impossible de supprimer l’image de fond." },
      { status: 500 },
    );
  }

  const storage = getProfileImageStorage();
  if (!storage) {
    return NextResponse.json({
      hasBackground: false,
      warning: "La référence a été supprimée, mais le stockage est indisponible.",
    });
  }

  try {
    await storage.client.send(new DeleteObjectCommand({ Bucket: bucket, Key: oldKey }));
    return NextResponse.json({ hasBackground: false });
  } catch (caught) {
    console.error("[Profile background] Could not delete background object", {
      userId: user.id,
      detail: caught instanceof Error ? caught.message : "Unknown storage error",
    });
    return NextResponse.json({
      hasBackground: false,
      warning: "La référence a été supprimée, mais le fichier n’a pas pu être effacé.",
    });
  } finally {
    storage.client.destroy();
  }
}
