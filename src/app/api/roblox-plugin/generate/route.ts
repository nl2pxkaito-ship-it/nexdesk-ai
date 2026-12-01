import { NextRequest, NextResponse } from "next/server";
import { authenticateRobloxPlugin } from "@/lib/roblox-plugin-auth";
import {
  robloxGeneratedProjectSchema,
  robloxPluginRequestSchema,
} from "@/lib/zod";

export const runtime = "nodejs";
export const maxDuration = 60;

const systemInstruction = `You are NexDesk AI, a Roblox Studio builder. Return one JSON object only, matching this exact shape:
{"name":"ProjectName","summary":"Short description","nodes":[{"id":"unique_id","kind":"instance","className":"ScreenGui","name":"MainGui","properties":{}},{"id":"title","kind":"instance","className":"TextLabel","name":"Title","parentId":"unique_id","properties":{"Text":"Hello","Size":{"type":"UDim2","xScale":1,"xOffset":0,"yScale":0,"yOffset":50}}},{"id":"client","kind":"script","className":"LocalScript","name":"Client","parentId":"unique_id","source":"print('ready')"}]}
Allowed instance classes: Folder, Model, Part, SpawnLocation, RemoteEvent, RemoteFunction, ScreenGui, Frame, ScrollingFrame, TextLabel, TextButton, TextBox, UICorner, UIStroke, UIListLayout, UIPadding, IntValue, NumberValue, StringValue, BoolValue.
Allowed script classes: Script, LocalScript, ModuleScript. Put code in the source field, never execute it. Build visible interfaces with ScreenGui and UI instances. If asked for a GUI, use sensible sizes, positions, colors, and readable text; no asset IDs are needed. For 3D scenes use anchored parts and useful positions. Keep the node list topologically ordered: a parent node must appear before its children. Each node must have kind "instance" or "script"; use "kind", never "type". Instance nodes must use className from the allowed instance classes and include a properties object. Script nodes must use className Script, LocalScript, or ModuleScript and include a non-empty source string. Do not invent node kinds or class names. Each id must be unique and use only letters, digits, underscore, or hyphen.
Property values may be strings, numbers, booleans, or typed objects: Vector2 {type:"Vector2",x:number,y:number}; Vector3 {type:"Vector3",x:number,y:number,z:number}; Color3 {type:"Color3",r:0..1,g:0..1,b:0..1}; UDim2 {type:"UDim2",xScale:number,xOffset:number,yScale:number,yOffset:number}; UDim {type:"UDim",scale:number,offset:number}; Enum {type:"Enum",enumType:"Material"|"PartType"|"Font"|"AutomaticSize"|"ZIndexBehavior"|"TextXAlignment"|"TextYAlignment"|"ScrollingDirection"|"FillDirection"|"HorizontalAlignment"|"VerticalAlignment"|"SortOrder",name:"EnumItemName"}. For ScreenGui use ZIndexBehavior with Sibling or Global. For text prefer Font as an Enum.Font value; FontFace is accepted as a Font enum value or font name and converted to Font.
Use only properties appropriate for each class. ZIndexBehavior is allowed only on ScreenGui, with Sibling or Global as its value; never put it on a Frame or another class. Frame supports Active and Draggable; TextBox supports PlaceholderColor3 as a Color3 value. Do not use loadstring, external requires, obfuscated code, or external network requests. Never create cheats, exploit scripts, backdoors, credential theft, or scripts targeting games the user does not own. Prefer short, safe, understandable scripts. Return at most 50 nodes.`;

type GeminiResponse = {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
    finishReason?: string;
  }>;
  error?: { code?: number; message?: string; status?: string };
};

export async function POST(request: NextRequest) {
  const auth = await authenticateRobloxPlugin(request);
  if (auth.status === "unauthorized") {
    return NextResponse.json({ error: "Plugin token is invalid or revoked." }, { status: 401 });
  }
  if (auth.status === "premium_required") {
    return NextResponse.json(
      { error: "The Roblox Studio plugin requires Premium or Admin access." },
      { status: 403 }
    );
  }
  if (auth.status === "rate_limited") {
    return NextResponse.json(
      { error: "Please wait a few seconds before generating another project." },
      { status: 429 }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "The server is missing GEMINI_API_KEY." },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsedRequest = robloxPluginRequestSchema.safeParse(body);
  if (!parsedRequest.success) {
    return NextResponse.json(
      { error: "Prompt or target service is invalid." },
      { status: 400 }
    );
  }

  const model = process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite";
  if (!/^[A-Za-z0-9._-]+$/.test(model)) {
    return NextResponse.json({ error: "Invalid GEMINI_MODEL configuration." }, { status: 500 });
  }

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
          contents: [{
            role: "user",
            parts: [{
              text: `Create a Roblox Studio project for this request: ${parsedRequest.data.prompt}\n\nTop-level generated objects will be parented to ${parsedRequest.data.targetService}.`,
            }],
          }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.2,
            maxOutputTokens: 8192,
          },
        }),
        signal: AbortSignal.timeout(55_000),
      }
    );
  } catch (caught) {
    const detail = caught instanceof Error ? caught.message : "Unknown network error";
    console.error("[Roblox plugin] Gemini request could not be reached", {
      model,
      detail: detail.replaceAll(apiKey, "[redacted]").slice(0, 500),
    });
    return NextResponse.json(
      { error: "Could not reach Gemini. Check the server connection and try again." },
      { status: 502 }
    );
  }

  let providerData: GeminiResponse;
  try {
    providerData = (await providerResponse.json()) as GeminiResponse;
  } catch {
    console.error("[Roblox plugin] Gemini returned a non-JSON response", {
      model,
      httpStatus: providerResponse.status,
    });
    return NextResponse.json(
      { error: "Gemini returned an unreadable response. Please try again later." },
      { status: 502 }
    );
  }

  if (!providerResponse.ok) {
    const providerMessage = providerData.error?.message
      ?.replaceAll(apiKey, "[redacted]")
      .slice(0, 500);
    console.error("[Roblox plugin] Gemini rejected the generation request", {
      model,
      httpStatus: providerResponse.status,
      providerCode: providerData.error?.code,
      providerStatus: providerData.error?.status,
      providerMessage,
    });

    const error =
      providerResponse.status === 429
        ? `Gemini quota or rate limit reached. ${providerMessage ?? "Try again later."}`
        : providerResponse.status === 401 || providerResponse.status === 403
          ? `Gemini rejected the API key or its permissions. ${providerMessage ?? "Check GEMINI_API_KEY and API access."}`
          : providerResponse.status === 404
            ? `Gemini model "${model}" was not found or is unavailable. ${providerMessage ?? "Check GEMINI_MODEL."}`
            : providerMessage || "Gemini could not generate the project.";
    return NextResponse.json({ error }, { status: 502 });
  }

  const generatedText = providerData?.candidates?.[0]?.content?.parts
    ?.map((part) => part.text ?? "")
    .join("")
    .trim();
  if (!generatedText) {
    console.error("[Roblox plugin] Gemini returned no candidate text", {
      model,
      finishReason: providerData.candidates?.[0]?.finishReason,
    });
    return NextResponse.json(
      { error: "Gemini returned no project. Try a more specific prompt." },
      { status: 502 }
    );
  }

  let generatedJson: unknown;
  try {
    generatedJson = JSON.parse(generatedText);
  } catch {
    console.error("[Roblox plugin] Gemini returned invalid JSON", {
      model,
      responseLength: generatedText.length,
    });
    return NextResponse.json(
      { error: "Gemini returned invalid project data. Please try again." },
      { status: 502 }
    );
  }

  const project = robloxGeneratedProjectSchema.safeParse(generatedJson);
  if (!project.success) {
    const issues = project.error.issues.slice(0, 5).map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    }));
    console.error("[Roblox plugin] Gemini returned unsupported project data", {
      model,
      issues,
    });
    return NextResponse.json(
      {
        error: `Gemini returned invalid project data: ${issues
          .map((issue) => `${issue.path || "project"}: ${issue.message}`)
          .join("; ")}`,
      },
      { status: 502 }
    );
  }

  return NextResponse.json({ project: project.data });
}
