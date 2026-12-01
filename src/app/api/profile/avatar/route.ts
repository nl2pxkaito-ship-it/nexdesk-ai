import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const bucket = "profile-avatars";
const maxAvatarBytes = 2 * 1024 * 1024;
const imageFormats = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

function getImageType(bytes: Uint8Array): keyof typeof imageFormats | null {
  const isPng =
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a;
  if (isPng) return "image/png";

  const isJpeg = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (isJpeg) return "image/jpeg";

  const isWebp =
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  if (isWebp) return "image/webp";

  return null;
}

function getStorageConfig() {
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
  const endpoint = process.env.AWS_ENDPOINT_URL_S3;
  const region = process.env.AWS_REGION;

  if (!accessKeyId || !secretAccessKey || !endpoint || !region) return null;

  return {
    client: new S3Client({
      region,
      endpoint: endpoint.replace(/\/+$/, ""),
      credentials: { accessKeyId, secretAccessKey },
      forcePathStyle: true,
    }),
  };
}

function getOwnedAvatarKey(image: string | null, userId: string) {
  const imagePrefix = `neon-avatar:${bucket}/${userId}/`;
  if (!image?.startsWith(imagePrefix)) return null;
  return image.slice("neon-avatar:".length);
}

function isImageContentType(
  contentType: string | undefined
): contentType is keyof typeof imageFormats {
  return contentType === "image/jpeg" || contentType === "image/png" || contentType === "image/webp";
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const key = getOwnedAvatarKey(user.image, user.id);
  if (!key) {
    return NextResponse.json({ error: "Aucune photo de profil enregistrée." }, { status: 404 });
  }

  const storage = getStorageConfig();
  if (!storage) {
    return NextResponse.json({ error: "Le stockage des photos n’est pas configuré." }, { status: 503 });
  }

  try {
    const object = await storage.client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
    const bytes = await object.Body?.transformToByteArray();
    if (!bytes || !isImageContentType(object.ContentType)) {
      return NextResponse.json({ error: "La photo enregistrée est indisponible." }, { status: 404 });
    }

    return new Response(Buffer.from(bytes), {
      headers: {
        "Cache-Control": "private, no-store",
        "Content-Type": object.ContentType,
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (caught) {
    console.error("[Profile avatar] Download failed", {
      userId: user.id,
      detail: caught instanceof Error ? caught.message : "Unknown storage error",
    });
    return NextResponse.json({ error: "Impossible de charger la photo de profil." }, { status: 502 });
  } finally {
    storage.client.destroy();
  }
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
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
  if (file.size === 0 || file.size > maxAvatarBytes) {
    return NextResponse.json(
      { error: "L’image doit faire moins de 2 Mo." },
      { status: 400 }
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const contentType = getImageType(bytes);
  if (!contentType) {
    return NextResponse.json(
      { error: "Formats acceptés : JPEG, PNG ou WebP." },
      { status: 400 }
    );
  }

  const storage = getStorageConfig();
  if (!storage) {
    return NextResponse.json(
      {
        error:
          "Le stockage des photos n’est pas configuré sur le serveur. Ajoute les variables AWS_* de Neon dans Vercel.",
      },
      { status: 503 }
    );
  }

  const oldKey = getOwnedAvatarKey(user.image, user.id);
  const key = `${bucket}/${user.id}/${randomUUID()}.${imageFormats[contentType]}`;
  const image = `neon-avatar:${key}`;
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
      })
    );
    uploaded = true;

    await prisma.user.update({
      where: { id: user.id },
      data: { image },
    });

    if (oldKey) {
      try {
        await storage.client.send(new DeleteObjectCommand({ Bucket: bucket, Key: oldKey }));
      } catch (caught) {
        cleanupWarning = true;
        console.error("[Profile avatar] Could not delete previous avatar", {
          userId: user.id,
          detail: caught instanceof Error ? caught.message : "Unknown storage error",
        });
      }
    }

    return NextResponse.json({
      profile: { image: "/api/profile/avatar" },
      warning: cleanupWarning ? "La nouvelle photo est enregistrée, mais l’ancienne n’a pas pu être supprimée." : undefined,
    });
  } catch (caught) {
    if (uploaded) {
      try {
        await storage.client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
      } catch (cleanupError) {
        console.error("[Profile avatar] Could not clean up failed upload", {
          userId: user.id,
          detail: cleanupError instanceof Error ? cleanupError.message : "Unknown storage error",
        });
      }
    }
    console.error("[Profile avatar] Upload failed", {
      userId: user.id,
      detail: caught instanceof Error ? caught.message : "Unknown storage error",
    });
    return NextResponse.json(
      { error: "Impossible d’enregistrer la photo. Vérifie la configuration du stockage." },
      { status: 500 }
    );
  } finally {
    storage.client.destroy();
  }
}
