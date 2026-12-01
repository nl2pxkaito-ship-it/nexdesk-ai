import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/current-user";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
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

  const source = await readFile(
    join(process.cwd(), "roblox-plugin", "NexDeskAI.lua"),
    "utf8"
  );

  return new Response(source, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": 'attachment; filename="NexDeskAI.lua"',
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
