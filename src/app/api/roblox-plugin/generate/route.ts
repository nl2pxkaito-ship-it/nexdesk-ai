import { NextRequest, NextResponse } from "next/server";
import { authenticateRobloxPlugin } from "@/lib/roblox-plugin-auth";
import {
  robloxGeneratedProjectSchema,
  robloxPluginRequestSchema,
} from "@/lib/zod";

export const runtime = "nodejs";
export const maxDuration = 60;

const systemInstruction = `You are NexDesk AI, a Roblox Studio builder. Return one JSON object only, matching this exact shape:
{"name":"ProjectName","summary":"Short description","nodes":[{"id":"map","kind":"instance","className":"Model","name":"Map","service":"Workspace","properties":{}},{"id":"building","kind":"instance","className":"Model","name":"Building","parentId":"map","properties":{}},{"id":"wall","kind":"instance","className":"Part","name":"Wall","parentId":"building","properties":{"Anchored":true,"Size":{"type":"Vector3","x":20,"y":12,"z":1},"Position":{"type":"Vector3","x":0,"y":6,"z":0},"Color":{"type":"Color3","r":0.5,"g":0.5,"b":0.5}}},{"id":"server","kind":"script","className":"Script","name":"GameServer","service":"ServerScriptService","source":"print('ready')"}]}
Allowed root destinations: Workspace, ServerScriptService, StarterGui, ReplicatedStorage, ServerStorage, StarterPack, StarterPlayer, StarterPlayerScripts, StarterCharacterScripts, Lighting, SoundService, Teams. StarterPlayerScripts and StarterCharacterScripts are containers under StarterPlayer and may be used as destinations for client scripts. A root node may set service to place it in that destination; descendants use parentId and must not set service. If service is omitted, use the requested default service.
Allowed instance classes: Folder, Model, Part, WedgePart, CornerWedgePart, TrussPart, Seat, VehicleSeat, SpawnLocation, Attachment, WeldConstraint, HingeConstraint, PointLight, SpotLight, SurfaceLight, ProximityPrompt, ClickDetector, Sound, Decal, Texture, Highlight, RemoteEvent, RemoteFunction, BindableEvent, BindableFunction, ScreenGui, BillboardGui, SurfaceGui, Frame, ScrollingFrame, TextLabel, TextButton, TextBox, UICorner, UIStroke, UIListLayout, UIPadding, IntValue, NumberValue, StringValue, BoolValue, ObjectValue, Configuration, StarterPlayerScripts, StarterCharacterScripts. Use only a class from this list for className. EnumItem is not an Instance class and must never be used as className; enum items are only typed values inside properties.
Allowed script classes: Script, LocalScript, ModuleScript. Put code in the source field, never execute it. For complete game systems, distribute roots appropriately: map/buildings in Workspace, server logic in ServerScriptService, templates in ServerStorage, shared modules/remotes in ReplicatedStorage, player client scripts in StarterPlayerScripts or StarterGui, and tools in StarterPack. For maps, create coherent Models and enough anchored Parts to form recognizable buildings, paths, terrain-like shapes, props, and spawn points; prioritize a complete playable layout over excessive tiny detail. For systems, include the required server/client scripts, remotes, state containers and UI, and connect them consistently. Build visible interfaces with ScreenGui and UI instances. Use sensible sizes, positions, colors, and readable text; no asset IDs are needed. Keep nodes topologically ordered: parents must appear before children. Each node must have kind "instance" or "script"; use "kind", never "type". Instance nodes need a properties object. Script nodes need a non-empty source string. Do not invent node kinds or class names. Each id must be unique and use only letters, digits, underscore, or hyphen.
Property values may be strings, numbers, booleans, or typed objects: Vector2 {type:"Vector2",x:number,y:number}; Vector3 {type:"Vector3",x:number,y:number,z:number}; Color3 {type:"Color3",r:0..1,g:0..1,b:0..1}; UDim2 {type:"UDim2",xScale:number,xOffset:number,yScale:number,yOffset:number}; UDim {type:"UDim",scale:number,offset:number}; Enum {type:"Enum",enumType:"Material"|"PartType"|"NormalId"|"Font"|"ActuatorType"|"AutomaticSize"|"ZIndexBehavior"|"TextXAlignment"|"TextYAlignment"|"ScrollingDirection"|"FillDirection"|"HorizontalAlignment"|"VerticalAlignment"|"SortOrder",name:"EnumItemName"}; NodeRef {type:"NodeRef",id:"earlier-node-id"}. NodeRef is only for constraint references: WeldConstraint.Part0/Part1 must reference earlier BaseParts, and HingeConstraint.Attachment0/Attachment1 must reference earlier Attachment instances. Create referenced parts and attachments before their constraints.
Enum item names must exactly match the Roblox API. For example, the material is named CorrodedMetal, not CorrugatedMetal.
Use only properties appropriate for each class. ZIndexBehavior is allowed only on ScreenGui, with Sibling or Global as its value; never put it on a Frame or another class. Do not use loadstring, external requires, obfuscated code, or external network requests. Never create cheats, exploit scripts, backdoors, credential theft, or scripts targeting games the user does not own. Generate safe, readable code with server-side validation for RemoteEvents and RemoteFunctions. The plugin inserts scripts as source but does not run them.

Build quality is essential. For 3D maps, buildings, props, and vehicles, put the root Model in Workspace even when the requested default service is StarterGui or another service. Use native Parts, WedgeParts, materials, lighting, and carefully placed geometry to create a detailed, coherent low-poly Roblox build; do not pretend primitive Parts are custom meshes or use made-up asset IDs. Plan scale and coordinates first so parts meet cleanly, openings are real gaps, and components do not float or overlap randomly.

For a building, never return just a box. Make the architecture recognizable and substantial: foundation, separate floor slabs, walls, support columns, framed windows, doors, roof/parapet, stairs, and, when scope permits, a believable interior with room divisions and facade details. Use a consistent palette and materials, add lighting and a few contextual details, and anchor structural pieces. A substantial building should usually use 50–100 thoughtfully placed Parts, within the 150-node project limit.

For a car or vehicle chassis, create a complete assembly rather than a decorative block: frame rails/cross-members, body panels, cockpit and VehicleSeat, four proportionate Cylinder wheels, and axles. Keep every moving BasePart unanchored; WeldConstraint fixed body parts using NodeRef references, and use HingeConstraints with correctly aligned Attachment pairs for wheel axles. Configure motor actuators with Enum.ActuatorType.Motor when a drivable vehicle is requested. Include a small, readable server Script to connect the VehicleSeat throttle/steering to the hinges when needed; never claim a chassis is drivable unless the constraints and control code are present. Keep the whole vehicle under a Workspace Model.

Match the project name, summary, and player-facing text to the user's language. For ordinary systems and UI, keep using the requested default service and the existing multi-service placement rules. Balance detail against the requested scope and return no more than 150 nodes.`;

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
              text: `Create a Roblox Studio project for this request: ${parsedRequest.data.prompt}\n\nUse ${parsedRequest.data.targetService} as the default service for ordinary root objects. The system instructions override this for 3D assets, which must be rooted in Workspace. Set the optional service field on other root nodes that belong in supported services so the full project can be created together.`,
            }],
          }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.2,
            maxOutputTokens: 12000,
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
