import { z } from "zod";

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

export const imagePromptSchema = z.object({
  prompt: z.string().min(3, "Prompt must be at least 3 characters"),
  category: z.string().default("general"),
});

export const supportTicketSchema = z.object({
  subject: z.string().trim().min(5).max(120),
  message: z.string().trim().min(10).max(5000),
});

export const supportTicketMessageSchema = z.object({
  content: z.string().trim().min(1).max(5000),
});

export const supportTicketStatusSchema = z.object({
  status: z.enum(["OPEN", "IN_PROGRESS", "CLOSED"]),
});

export const userSettingsSchema = z.object({
  language: z.enum(["en", "fr", "es", "de"]),
  theme: z.enum(["dark", "light"]),
  emailNotif: z.boolean(),
  pushNotif: z.boolean(),
});

const robloxServiceSchema = z.enum([
  "Workspace",
  "ServerScriptService",
  "StarterGui",
  "ReplicatedStorage",
  "ServerStorage",
]);

const robloxEnumTypeSchema = z.enum([
  "Material",
  "PartType",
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
]);

const robloxInstanceProperties: Record<string, string[]> = {
  Part: ["Anchored", "CanCollide", "Size", "Position", "Color", "Material", "Transparency", "Shape"],
  SpawnLocation: ["Anchored", "CanCollide", "Size", "Position", "Color", "Material", "Transparency"],
  ScreenGui: ["ResetOnSpawn", "IgnoreGuiInset", "DisplayOrder", "ZIndexBehavior"],
  Frame: ["Size", "Position", "AnchorPoint", "BackgroundColor3", "BackgroundTransparency", "BorderSizePixel", "Visible", "Rotation", "ClipsDescendants", "Active", "Draggable"],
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
};

const robloxNodeBase = z.object({
  id: z.string().regex(/^[A-Za-z0-9_-]{1,40}$/),
  name: z.string().trim().min(1).max(80),
  parentId: z.string().regex(/^[A-Za-z0-9_-]{1,40}$/).optional(),
});

const robloxInstanceNodeSchema = robloxNodeBase.extend({
  kind: z.literal("instance"),
  className: z.enum([
    "Folder",
    "Model",
    "Part",
    "SpawnLocation",
    "RemoteEvent",
    "RemoteFunction",
    "ScreenGui",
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
  ]),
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
  nodes: z.array(robloxNodeSchema).min(1).max(50),
}).superRefine((project, context) => {
  const knownIds = new Set<string>();
  project.nodes.forEach((node, index) => {
    if (node.kind === "instance") {
      const allowedProperties = robloxInstanceProperties[node.className] ?? [];
      for (const property of Object.keys(node.properties)) {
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
    knownIds.add(node.id);
  });
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ChatMessageInput = z.infer<typeof chatMessageSchema>;
export type ImagePromptInput = z.infer<typeof imagePromptSchema>;