import { z } from "zod";
import {
  MAX_CHAT_ASSISTANT_MESSAGE_CHARS,
  MAX_CHAT_HISTORY_CHARS,
  MAX_CHAT_MESSAGES,
  MAX_CHAT_USER_MESSAGE_CHARS,
} from "@/lib/chat-limits";

export const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export const chatMessageSchema = z.object({
  content: z.string().min(1, "Message cannot be empty"),
});

const chatImageSchema = z.object({
  mimeType: z.enum(["image/jpeg", "image/png", "image/webp"]),
  data: z.string().min(4).max(13_400_000).regex(/^[A-Za-z0-9+/]+={0,2}$/),
}).strict().refine((image) => image.data.length % 4 === 0);

const chatAudioSchema = z.object({
  mimeType: z.enum(["audio/mpeg", "audio/mp3", "audio/wav", "audio/wave", "audio/x-wav", "audio/mp4", "audio/aac", "audio/ogg"]),
  data: z.string().min(4).max(13_400_000).regex(/^[A-Za-z0-9+/]+={0,2}$/),
  name: z.string().trim().min(1).max(255),
}).strict().refine((audio) => audio.data.length % 4 === 0);

export const aiChatRequestSchema = z.object({
  mode: z.enum(["safe", "uncensored"]).default("safe"),
  image: chatImageSchema.optional(),
  images: z.array(chatImageSchema).max(6).optional(),
  audio: z.array(chatAudioSchema).max(3).optional(),
  messages: z.array(
    z.discriminatedUnion("role", [
      z.object({
        role: z.literal("user"),
        content: z.string().trim().min(1).max(MAX_CHAT_USER_MESSAGE_CHARS),
      }).strict(),
      z.object({
        role: z.literal("assistant"),
        content: z.string().trim().min(1).max(MAX_CHAT_ASSISTANT_MESSAGE_CHARS),
      }).strict(),
    ])
  ).min(1).max(MAX_CHAT_MESSAGES),
}).strict().superRefine(({ messages }, context) => {
  if (messages[messages.length - 1]?.role !== "user") {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["messages"],
      message: "The latest chat message must be from the user.",
    });
  }
  if (messages.reduce((total, message) => total + message.content.length, 0) > MAX_CHAT_HISTORY_CHARS) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["messages"],
      message: "Chat history is too long.",
    });
  }
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(60),
}).strict();

export const imagePromptSchema = z.object({
  prompt: z.string().min(3, "Prompt must be at least 3 characters"),
  category: z.string().default("general"),
});

export const imageGenerationRequestSchema = z.object({
  prompt: z.string().trim().min(3).max(1200),
  mode: z.enum(["safe", "uncensored"]).default("safe"),
}).strict();

export const supportTicketSchema = z.object({
  subject: z.string().trim().min(5).max(120),
  message: z.string().trim().min(10).max(5000),
  priority: z.enum(["CAN_WAIT", "NOT_TOO_URGENT", "URGENT"]).default("NOT_TOO_URGENT"),
});

export const supportTicketTranslationRequestSchema = supportTicketSchema.extend({
  language: z.enum(["en", "fr", "es", "de", "ar"]),
}).strict();

export const supportTicketTranslationResponseSchema = z.object({
  subject: z.string().trim().min(5).max(120),
  message: z.string().trim().min(10).max(5000),
}).strict();

export const supportTicketMessageSchema = z.object({
  content: z.string().trim().min(1).max(5000),
});

export const supportTicketStatusSchema = z.object({
  status: z.enum(["OPEN", "IN_PROGRESS", "CLOSED"]),
});

export const userSettingsSchema = z.object({
  language: z.enum(["en", "fr", "es", "de", "ar"]),
  theme: z.enum(["dark", "light"]),
  emailNotif: z.boolean(),
  pushNotif: z.boolean(),
});

const robloxServiceNames = [
  "Workspace",
  "ServerScriptService",
  "StarterGui",
  "ReplicatedStorage",
  "ServerStorage",
  "StarterPack",
  "StarterPlayer",
  "Lighting",
  "SoundService",
  "Teams",
] as const;

const robloxServiceSchema = z.enum(robloxServiceNames);
const robloxNodeServiceSchema = z.enum([
  ...robloxServiceNames,
  "StarterPlayerScripts",
  "StarterCharacterScripts",
]);

const robloxEnumTypeSchema = z.enum([
  "Material",
  "PartType",
  "NormalId",
  "ActuatorType",
  "Font",
  "AutomaticSize",
  "ZIndexBehavior",
  "TextXAlignment",
  "TextYAlignment",
  "ScrollingDirection",
  "FillDirection",
  "HorizontalAlignment",
  "VerticalAlignment",
  "SortOrder",
]);

const robloxPropertyValueSchema = z.union([
  z.string().max(500),
  z.number().finite(),
  z.boolean(),
  z.object({
    type: z.literal("Vector3"),
    x: z.number().finite(),
    y: z.number().finite(),
    z: z.number().finite(),
  }).strict(),
  z.object({
    type: z.literal("Vector2"),
    x: z.number().finite(),
    y: z.number().finite(),
  }).strict(),
  z.object({
    type: z.literal("Color3"),
    r: z.number().min(0).max(1),
    g: z.number().min(0).max(1),
    b: z.number().min(0).max(1),
  }).strict(),
  z.object({
    type: z.literal("UDim2"),
    xScale: z.number().finite(),
    xOffset: z.number().finite(),
    yScale: z.number().finite(),
    yOffset: z.number().finite(),
  }).strict(),
  z.object({
    type: z.literal("UDim"),
    scale: z.number().finite(),
    offset: z.number().finite(),
  }).strict(),
  z.object({
    type: z.literal("Enum"),
    enumType: robloxEnumTypeSchema,
    name: z.string().regex(/^[A-Za-z][A-Za-z0-9]*$/),
  }).strict(),
  z.object({
    type: z.literal("NodeRef"),
    id: z.string().regex(/^[A-Za-z0-9_-]{1,40}$/),
  }).strict(),
]);

const robloxInstanceProperties: Record<string, string[]> = {
  Part: ["Anchored", "CanCollide", "CanTouch", "CanQuery", "CastShadow", "Size", "Position", "Orientation", "Color", "Material", "Transparency", "Reflectance", "Shape"],
  WedgePart: ["Anchored", "CanCollide", "CanTouch", "CanQuery", "CastShadow", "Size", "Position", "Orientation", "Color", "Material", "Transparency", "Reflectance"],
  CornerWedgePart: ["Anchored", "CanCollide", "CanTouch", "CanQuery", "CastShadow", "Size", "Position", "Orientation", "Color", "Material", "Transparency", "Reflectance"],
  TrussPart: ["Anchored", "CanCollide", "CanTouch", "CanQuery", "Size", "Position", "Orientation", "Color", "Material", "Transparency"],
  Seat: ["Anchored", "CanCollide", "CanTouch", "CanQuery", "Size", "Position", "Orientation", "Color", "Material", "Transparency"],
  VehicleSeat: ["Anchored", "CanCollide", "CanTouch", "CanQuery", "Size", "Position", "Orientation", "Color", "Material", "Transparency", "MaxSpeed", "Torque", "TurnSpeed"],
  WeldConstraint: ["Enabled", "Part0", "Part1"],
  HingeConstraint: ["Enabled", "Attachment0", "Attachment1", "ActuatorType", "AngularVelocity", "MotorMaxTorque", "ServoMaxTorque", "TargetAngle", "LimitsEnabled", "LowerAngle", "UpperAngle"],
  SpawnLocation: ["Anchored", "CanCollide", "CanTouch", "CanQuery", "Size", "Position", "Orientation", "Color", "Material", "Transparency", "Neutral", "Duration"],
  Attachment: ["Position", "Orientation", "Axis", "SecondaryAxis"],
  PointLight: ["Enabled", "Color", "Brightness", "Range", "Shadows"],
  SpotLight: ["Enabled", "Color", "Brightness", "Range", "Shadows", "Angle", "Face"],
  SurfaceLight: ["Enabled", "Color", "Brightness", "Range", "Shadows", "Angle", "Face"],
  ProximityPrompt: ["ActionText", "ObjectText", "HoldDuration", "MaxActivationDistance", "RequiresLineOfSight", "Enabled"],
  ClickDetector: ["MaxActivationDistance"],
  Sound: ["SoundId", "Volume", "PlaybackSpeed", "Looped", "RollOffMaxDistance"],
  Decal: ["Texture", "Face", "Transparency", "Color3"],
  Texture: ["Texture", "Face", "Transparency", "Color3", "StudsPerTileU", "StudsPerTileV"],
  Highlight: ["Enabled", "FillColor", "FillTransparency", "OutlineColor", "OutlineTransparency"],
  ScreenGui: ["ResetOnSpawn", "IgnoreGuiInset", "DisplayOrder", "ZIndexBehavior"],
  Frame: ["Size", "Position", "AnchorPoint", "BackgroundColor3", "BackgroundTransparency", "BorderSizePixel", "Visible", "Rotation", "ClipsDescendants", "Active", "Draggable"],
  BillboardGui: ["Size", "StudsOffset", "AlwaysOnTop", "Enabled", "LightInfluence", "MaxDistance"],
  SurfaceGui: ["CanvasSize", "Face", "AlwaysOnTop", "Enabled", "LightInfluence"],
  TextLabel: ["Size", "Position", "AnchorPoint", "BackgroundColor3", "BackgroundTransparency", "BorderSizePixel", "Visible", "Text", "TextColor3", "TextSize", "TextScaled", "TextWrapped", "Font", "FontFace", "TextXAlignment", "TextYAlignment"],
  TextButton: ["Size", "Position", "AnchorPoint", "BackgroundColor3", "BackgroundTransparency", "BorderSizePixel", "Visible", "Text", "TextColor3", "TextSize", "TextScaled", "TextWrapped", "Font", "FontFace", "TextXAlignment", "TextYAlignment", "AutoButtonColor"],
  TextBox: ["Size", "Position", "AnchorPoint", "BackgroundColor3", "BackgroundTransparency", "BorderSizePixel", "Visible", "Text", "TextColor3", "TextSize", "TextScaled", "TextWrapped", "Font", "FontFace", "TextXAlignment", "TextYAlignment", "PlaceholderText", "PlaceholderColor3", "ClearTextOnFocus"],
  ScrollingFrame: ["Size", "Position", "AnchorPoint", "BackgroundColor3", "BackgroundTransparency", "BorderSizePixel", "Visible", "Rotation", "ClipsDescendants", "CanvasSize", "CanvasPosition", "AutomaticCanvasSize", "ScrollingDirection", "ScrollBarThickness", "ScrollBarImageColor3", "ScrollBarImageTransparency"],
  UICorner: ["CornerRadius"],
  UIStroke: ["Color", "Thickness", "Transparency"],
  UIListLayout: ["FillDirection", "HorizontalAlignment", "VerticalAlignment", "SortOrder", "Padding"],
  UIPadding: ["PaddingLeft", "PaddingRight", "PaddingTop", "PaddingBottom"],
  IntValue: ["Value"],
  NumberValue: ["Value"],
  StringValue: ["Value"],
  BoolValue: ["Value"],
  ObjectValue: ["Value"],
};

const robloxInstanceClassNames = [
  "Folder",
  "Model",
  "Part",
  "WedgePart",
  "CornerWedgePart",
  "TrussPart",
  "Seat",
  "VehicleSeat",
  "WeldConstraint",
  "HingeConstraint",
  "SpawnLocation",
  "Attachment",
  "PointLight",
  "SpotLight",
  "SurfaceLight",
  "ProximityPrompt",
  "ClickDetector",
  "Sound",
  "Decal",
  "Texture",
  "Highlight",
  "RemoteEvent",
  "RemoteFunction",
  "BindableEvent",
  "BindableFunction",
  "ScreenGui",
  "BillboardGui",
  "SurfaceGui",
  "Frame",
  "TextLabel",
  "TextButton",
  "TextBox",
  "ScrollingFrame",
  "UICorner",
  "UIStroke",
  "UIListLayout",
  "UIPadding",
  "IntValue",
  "NumberValue",
  "StringValue",
  "BoolValue",
  "ObjectValue",
  "Configuration",
  "StarterPlayerScripts",
  "StarterCharacterScripts",
] as const;

const robloxBasePartClasses = [
  "Part",
  "WedgePart",
  "CornerWedgePart",
  "TrussPart",
  "Seat",
  "VehicleSeat",
  "SpawnLocation",
] as const;

const robloxNodeReferenceTargets: Record<string, Record<string, readonly string[]>> = {
  WeldConstraint: {
    Part0: robloxBasePartClasses,
    Part1: robloxBasePartClasses,
  },
  HingeConstraint: {
    Attachment0: ["Attachment"],
    Attachment1: ["Attachment"],
  },
};

const robloxRequiredNodeReferences: Record<string, readonly string[]> = {
  WeldConstraint: ["Part0", "Part1"],
  HingeConstraint: ["Attachment0", "Attachment1"],
};

const robloxNodeBase = z.object({
  id: z.string().regex(/^[A-Za-z0-9_-]{1,40}$/),
  name: z.string().trim().min(1).max(80),
  parentId: z.string().regex(/^[A-Za-z0-9_-]{1,40}$/).optional(),
  service: robloxNodeServiceSchema.optional(),
});

const robloxInstanceNodeSchema = robloxNodeBase.extend({
  kind: z.literal("instance"),
  className: z.enum(robloxInstanceClassNames),
  properties: z.record(z.string(), robloxPropertyValueSchema).default({}),
});

const robloxScriptNodeSchema = robloxNodeBase.extend({
  kind: z.literal("script"),
  className: z.enum(["Script", "LocalScript", "ModuleScript"]),
  source: z.string().trim().min(1).max(16000),
});

const robloxNodeSchema = z.discriminatedUnion("kind", [
  robloxInstanceNodeSchema,
  robloxScriptNodeSchema,
]);

export const robloxPluginRequestSchema = z.object({
  prompt: z.string().trim().min(4).max(1200),
  targetService: robloxServiceSchema,
});

export const testimonialSchema = z.object({
  content: z.string().trim().min(15).max(500),
  rating: z.number().int().min(1).max(5),
  role: z.string().trim().max(80).optional(),
});

export const adminUserUpdateSchema = z.object({
  userId: z.string().min(1).max(64),
  role: z.enum(["USER", "ADMIN"]).optional(),
  plan: z.enum(["FREE", "PREMIUM"]).optional(),
}).refine((data) => data.role !== undefined || data.plan !== undefined, {
  message: "Choose a role or plan to update.",
});

export const robloxGeneratedProjectSchema = z.object({
  name: z.string().trim().min(1).max(60),
  summary: z.string().trim().min(1).max(500),
  nodes: z.array(robloxNodeSchema).min(1).max(150),
}).superRefine((project, context) => {
  const knownIds = new Set<string>();
  const previousNodes = new Map<
    string,
    { kind: "instance" | "script"; className?: string }
  >();
  project.nodes.forEach((node, index) => {
    if (node.kind === "instance") {
      const allowedProperties = robloxInstanceProperties[node.className] ?? [];
      for (const [property, value] of Object.entries(node.properties)) {
        if (!allowedProperties.includes(property)) {
          context.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["nodes", index, "properties", property],
            message: `Property ${property} is not allowed for ${node.className}`,
          });
        } else if (property === "FontFace") {
          const value = node.properties[property];
          const isFontEnum =
            typeof value === "object" &&
            value !== null &&
            "type" in value &&
            value.type === "Enum" &&
            "enumType" in value &&
            value.enumType === "Font";
          if (typeof value !== "string" && !isFontEnum) {
            context.addIssue({
              code: z.ZodIssueCode.custom,
              path: ["nodes", index, "properties", property],
              message: "FontFace must be a Font enum value or font name.",
            });
          }
        }

        if (
          typeof value === "object" &&
          value !== null &&
          "type" in value &&
          value.type === "NodeRef"
        ) {
          const targets = robloxNodeReferenceTargets[node.className]?.[property];
          const referencedNode = previousNodes.get(value.id);
          if (!targets) {
            context.addIssue({
              code: z.ZodIssueCode.custom,
              path: ["nodes", index, "properties", property],
              message: "NodeRef is not allowed for this property",
            });
          } else if (
            !referencedNode ||
            referencedNode.kind !== "instance" ||
            !targets.includes(referencedNode.className ?? "")
          ) {
            context.addIssue({
              code: z.ZodIssueCode.custom,
              path: ["nodes", index, "properties", property],
              message: "NodeRef must target an earlier instance of the required class",
            });
          }
        }
      }

      for (const property of robloxRequiredNodeReferences[node.className] ?? []) {
        const value = node.properties[property];
        if (
          typeof value !== "object" ||
          value === null ||
          !("type" in value) ||
          value.type !== "NodeRef"
        ) {
          context.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["nodes", index, "properties", property],
            message: "This constraint property must reference an earlier instance",
          });
        }
      }
    }

    if (knownIds.has(node.id)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["nodes", index, "id"],
        message: "Node IDs must be unique",
      });
    }
    if (node.parentId && !knownIds.has(node.parentId)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["nodes", index, "parentId"],
        message: "A parent must be defined before its children",
      });
    }
    if (node.parentId && node.service) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["nodes", index, "service"],
        message: "Only root nodes can select a target service",
      });
    }
    knownIds.add(node.id);
    previousNodes.set(node.id, {
      kind: node.kind,
      ...(node.kind === "instance" ? { className: node.className } : {}),
    });
  });
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ChatMessageInput = z.infer<typeof chatMessageSchema>;
export type ImagePromptInput = z.infer<typeof imagePromptSchema>;