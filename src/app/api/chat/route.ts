import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/current-user";
import { aiChatRequestSchema } from "@/lib/zod";

export const runtime = "nodejs";
export const maxDuration = 60;

const systemInstruction = `You are NexDesk AI, a helpful general-purpose assistant. Answer in the same language as the user's latest message. Help with coding, explanations, learning, writing, research, games, images, audio, links, and everyday questions. Give practical, accurate and complete answers. Use Markdown code fences with the correct language for code. Ask a concise clarifying question only when essential details are missing. Never claim code was run or tested unless it actually was.

Help only with lawful, safe and authorized activities. Do not provide cheats, exploit scripts, unauthorized game manipulation, backdoors, credential theft, malware, or instructions to evade security controls. If asked for those, briefly refuse that part and offer a safe alternative.`;

const codingInstructions = `For coding requests, provide a complete, runnable implementation in the requested language rather than a sketch. Do not omit sections with ellipses or placeholders, and ensure every described button, event, and function has working behavior. For website requests without a specified framework, prefer one self-contained index.html with inline CSS and JavaScript so the entire site can be saved and opened as a single file; avoid external dependencies unless they are essential. If the user requests a framework or a multi-file project, follow that stack. For every new project, format each file as a heading exactly like "### File: relative/path.ext" immediately followed by a fenced code block containing its complete contents; never use absolute paths. If the latest user request is a follow-up to code you already provided, output only the complete contents of files that need to be added or changed, each with its exact path in that format; do not repeat unchanged files or the whole project. For follow-up changes, keep the response focused on the code to replace/add and a brief note only if necessary. Explain dependencies and run instructions for new projects. State assumptions and ask a concise clarifying question only when essential details are missing. Never claim code was run or tested unless it actually was.`;
const safetyInstructions = `Help only with legitimate development, including Roblox experiences the user owns or is authorized to build. Do not provide cheats, exploit scripts, unauthorized game manipulation, backdoors, credential theft, malware, or instructions to evade security controls. If asked for those, briefly refuse that part and offer a safe alternative.`;
const systemInstructions = {
  safe: `${systemInstruction} ${codingInstructions}`,
  uncensored: `You are NexDesk AI Uncensored, a direct general-purpose assistant. Be candid and avoid unnecessary disclaimers, but do not claim capabilities you do not have. Answer in the same language as the user's latest message. You can discuss coding, general knowledge, writing, media and other non-harmful topics. ${codingInstructions} ${safetyInstructions}`,
} as const;

type GeminiChatResponse = {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
    finishReason?: string;
  }>;
  error?: { code?: number; message?: string; status?: string };
};

type ChatAttachment = {
  mimeType: string;
  data: string;
};

function isAllowedPublicUrl(value: URL) {
  if (value.protocol !== "http:" && value.protocol !== "https:") return false;
  const host = value.hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local")) return false;
  if (/^(10\.|127\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|192\.168\.|0\.|::1$|fc00:|fe80:)/i.test(host)) return false;
  return true;
}

function htmlToText(html: string) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCharCode(Number(code)))
    .replace(/\s+/g, " ")
    .trim();
}

async function readPublicLinks(text: string) {
  const matches = Array.from(
    text.matchAll(/https?:\/\/[^\s<>"')\]]+/gi),
    (match) => match[0],
  ).filter((value, index, values) => values.indexOf(value) === index)
    .slice(0, 3);
  const results: Array<{ label: string; text?: string; image?: ChatAttachment }> = [];

  for (const rawUrl of matches) {
    try {
      const url = new URL(rawUrl);
      if (!isAllowedPublicUrl(url)) continue;
      const response = await fetch(url, {
        redirect: "follow",
        signal: AbortSignal.timeout(8000),
        headers: { "User-Agent": "NexDeskAI/1.0" },
      });
      if (!response.ok) {
        results.push({ label: rawUrl, text: `Link returned HTTP ${response.status}.` });
        continue;
      }
      const finalUrl = new URL(response.url || rawUrl);
      if (!isAllowedPublicUrl(finalUrl)) continue;

      const contentType = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase() ?? "";
      if (contentType.startsWith("image/") && /^(image\/jpeg|image\/png|image\/webp)$/.test(contentType)) {
        const bytes = await response.arrayBuffer();
        if (bytes.byteLength <= 5_000_000) {
          results.push({
            label: rawUrl,
            image: {
              mimeType: contentType,
              data: Buffer.from(bytes).toString("base64"),
            },
          });
        }
        continue;
      }
      if (contentType.includes("text") || contentType.includes("json") || contentType.includes("xml")) {
        const body = await response.text();
        const textContent = contentType.includes("html")
          ? htmlToText(body)
          : body;
        results.push({ label: rawUrl, text: textContent.slice(0, 12000) });
      } else {
        results.push({ label: rawUrl, text: `The link has content type ${contentType || "unknown"}; direct text extraction is unavailable.` });
      }
    } catch {
      results.push({ label: rawUrl, text: "The link could not be opened." });
    }
  }
  return results;
}

export async function POST(request: NextRequest) {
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

  const parsed = aiChatRequestSchema.safeParse(body);
  if (!parsed.success) {
    const hasInvalidImage = parsed.error.issues.some((issue) => issue.path[0] === "image");
    return NextResponse.json(
      {
        error: hasInvalidImage
          ? "Image invalide. Utilise une image PNG, JPEG ou WebP de 3 Mo maximum."
          : "Le message est trop long ou l’historique dépasse la limite. Essaie un nouveau chat ou raccourcis ton dernier message.",
      },
      { status: 400 }
    );
  }

  const { mode, image, images, audio, messages: requestMessages } = parsed.data;
  if (mode === "uncensored" && !user.isPremium) {
    return NextResponse.json(
      { error: "Le mode NexDeskAI Uncensored est réservé aux comptes Premium." },
      { status: 403 }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Le serveur n’a pas configuré GEMINI_API_KEY." },
      { status: 503 }
    );
  }

  const model = process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite";
  if (!/^[A-Za-z0-9._-]+$/.test(model)) {
    return NextResponse.json({ error: "Configuration GEMINI_MODEL invalide." }, { status: 500 });
  }

  const messages = requestMessages.slice(-12);
  while (messages[0]?.role === "assistant") messages.shift();
  const latestUserMessage = [...messages].reverse().find((message) => message.role === "user");
  const linkedResources = latestUserMessage ? await readPublicLinks(latestUserMessage.content) : [];
  const linkContext = linkedResources
    .filter((resource) => resource.text)
    .map((resource) => `[Linked resource: ${resource.label}]\n${resource.text}`)
    .join("\n\n");
  const previousAssistantHasCode = messages
    .slice(0, -1)
    .some((message) => message.role === "assistant" && message.content.includes("```"));
  const responseInstructions = previousAssistantHasCode
    ? `${systemInstructions[mode]} When the latest request asks to extend, fix, or debug code from earlier in this conversation, return only complete contents for the files that must change, using the exact "### File: relative/path.ext" heading and a fenced code block for each. Do not repeat unchanged files or the full project. If the latest request is unrelated to that code, answer it normally.`
    : systemInstructions[mode];

  const providerUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  const providerRequest = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: responseInstructions }] },
      contents: messages.map((message, index) => ({
        role: message.role === "assistant" ? "model" : "user",
        parts: [
          {
            text: index === messages.length - 1
              ? `${message.content}${linkContext ? `\n\n[Content loaded from links]\n${linkContext}` : ""}`
              : message.content,
          },
          ...(index === messages.length - 1
            ? [
                ...(image ? [{ inlineData: { mimeType: image.mimeType, data: image.data } }] : []),
                ...(images ?? []).map((item) => ({
                  inlineData: { mimeType: item.mimeType, data: item.data },
                })),
                ...(audio ?? []).map((item) => ({
                  inlineData: { mimeType: item.mimeType, data: item.data },
                })),
                ...linkedResources
                  .filter((resource) => resource.image)
                  .map((resource) => ({
                    inlineData: {
                      mimeType: resource.image!.mimeType,
                      data: resource.image!.data,
                    },
                  })),
              ]
            : []),
        ],
      })),
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 12000,
      },
    }),
  };
  const requestDeadline = Date.now() + 55_000;
  const sendProviderRequest = () => {
    const remainingMs = requestDeadline - Date.now();
    if (remainingMs <= 0) throw new Error("Gemini request timed out");

    return fetch(providerUrl, {
      ...providerRequest,
      signal: AbortSignal.timeout(remainingMs),
    });
  };

  let providerResponse: Response;
  try {
    providerResponse = await sendProviderRequest();
    if (providerResponse.status === 503) {
      await new Promise((resolve) =>
        setTimeout(resolve, Math.min(750, Math.max(0, requestDeadline - Date.now())))
      );
      if (Date.now() < requestDeadline) {
        providerResponse = await sendProviderRequest();
      }
    }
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
