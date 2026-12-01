import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/current-user";
import { aiChatRequestSchema } from "@/lib/zod";

export const runtime = "nodejs";
export const maxDuration = 60;

const systemInstruction = `You are NexDesk AI, a helpful coding assistant. Answer in the same language as the user's latest message. Give practical explanations and complete, readable code when requested. Use Markdown code fences with the correct language. Ask a concise clarifying question only when essential details are missing.

Help with legitimate development, including Roblox experiences the user owns or is authorized to build. Do not provide cheats, exploit scripts, unauthorized game manipulation, backdoors, credential theft, malware, or instructions to evade security controls. If asked for those, briefly refuse that part and offer a safe alternative. Never claim code was run or tested unless it actually was.`;

type GeminiChatResponse = {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
    finishReason?: string;
  }>;
  error?: { code?: number; message?: string; status?: string };
};

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Le serveur n’a pas configuré GEMINI_API_KEY." },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corps JSON invalide." }, { status: 400 });
  }

  const parsed = aiChatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Le message ou l’historique est invalide." }, { status: 400 });
  }

  const model = process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite";
  if (!/^[A-Za-z0-9._-]+$/.test(model)) {
    return NextResponse.json({ error: "Configuration GEMINI_MODEL invalide." }, { status: 500 });
  }

  const messages = parsed.data.messages.slice(-12);
  while (messages[0]?.role === "assistant") messages.shift();

  let providerResponse: Response;
  try {
    providerResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: messages.map((message) => ({
            role: message.role === "assistant" ? "model" : "user",
            parts: [{ text: message.content }],
          })),
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 4096,
          },
        }),
        signal: AbortSignal.timeout(55_000),
      }
    );
  } catch (caught) {
    const detail = caught instanceof Error ? caught.message : "Unknown network error";
    console.error("[AI chat] Gemini request could not be reached", {
      model,
      detail: detail.replaceAll(apiKey, "[redacted]").slice(0, 500),
    });
    return NextResponse.json(
      { error: "Impossible de joindre Gemini. Réessaie dans quelques instants." },
      { status: 502 }
    );
  }

  let providerData: GeminiChatResponse;
  try {
    providerData = (await providerResponse.json()) as GeminiChatResponse;
  } catch {
    console.error("[AI chat] Gemini returned a non-JSON response", {
      model,
      httpStatus: providerResponse.status,
    });
    return NextResponse.json(
      { error: "Gemini a renvoyé une réponse illisible. Réessaie plus tard." },
      { status: 502 }
    );
  }

  if (!providerResponse.ok) {
    const providerMessage = providerData.error?.message
      ?.replaceAll(apiKey, "[redacted]")
      .slice(0, 500);
    console.error("[AI chat] Gemini rejected the request", {
      model,
      httpStatus: providerResponse.status,
      providerCode: providerData.error?.code,
      providerStatus: providerData.error?.status,
      providerMessage,
    });

    const error =
      providerResponse.status === 429
        ? "La limite ou le quota Gemini est atteint. Réessaie plus tard."
        : providerResponse.status === 503
          ? "Gemini est temporairement surchargé. Réessaie dans quelques minutes."
          : providerResponse.status === 401 || providerResponse.status === 403
            ? "Gemini a refusé la clé API. Vérifie sa configuration sur le serveur."
            : providerMessage || "Gemini n’a pas pu répondre.";
    return NextResponse.json({ error }, { status: 502 });
  }

  const reply = providerData.candidates?.[0]?.content?.parts
    ?.map((part) => part.text ?? "")
    .join("")
    .trim();
  if (!reply) {
    console.error("[AI chat] Gemini returned no text", {
      model,
      finishReason: providerData.candidates?.[0]?.finishReason,
    });
    return NextResponse.json(
      { error: "Gemini n’a pas renvoyé de réponse. Essaie de reformuler ta demande." },
      { status: 502 }
    );
  }

  return NextResponse.json({ reply });
}
