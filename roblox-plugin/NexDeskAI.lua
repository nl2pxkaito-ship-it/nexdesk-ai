local HttpService = game:GetService("HttpService")

local toolbar = plugin:CreateToolbar("NexDeskAI")
local button = toolbar:CreateButton(
	"NexDeskAI",
	"Open NexdeskAI",
	"rbxassetid://137771819246078"
)
button.ClickableWhenViewportHidden = true

local widgetInfo = DockWidgetPluginGuiInfo.new(
	Enum.InitialDockState.Float,
	false,
	false,
	420,
	700,
	340,
	520
)
local widget = plugin:CreateDockWidgetPluginGuiAsync("NexDeskAIWidget", widgetInfo)
widget.Title = "NexDeskAI"

local function make(className, properties, parent)
	local instance = Instance.new(className)
	for property, value in pairs(properties) do
		instance[property] = value
	end
	instance.Parent = parent
	return instance
end

local root = make("Frame", {
	BackgroundColor3 = Color3.fromRGB(18, 18, 20),
	BorderSizePixel = 0,
	Size = UDim2.fromScale(1, 1),
}, widget)

make("UIPadding", {
	PaddingTop = UDim.new(0, 14),
	PaddingBottom = UDim.new(0, 14),
	PaddingLeft = UDim.new(0, 14),
	PaddingRight = UDim.new(0, 14),
}, root)

make("UIListLayout", {
	Padding = UDim.new(0, 9),
	SortOrder = Enum.SortOrder.LayoutOrder,
}, root)

make("TextLabel", {
	BackgroundTransparency = 1,
	Font = Enum.Font.GothamBold,
	LayoutOrder = 1,
	Size = UDim2.new(1, 0, 0, 28),
	Text = "NexDeskAI — Roblox Builder",
	TextColor3 = Color3.fromRGB(255, 255, 255),
	TextSize = 17,
	TextXAlignment = Enum.TextXAlignment.Left,
}, root)

local function makeLabel(text, order, height)
	return make("TextLabel", {
		BackgroundTransparency = 1,
		Font = Enum.Font.Gotham,
		LayoutOrder = order,
		Size = UDim2.new(1, 0, 0, height or 18),
		Text = text,
		TextColor3 = Color3.fromRGB(190, 190, 198),
		TextSize = 12,
		TextXAlignment = Enum.TextXAlignment.Left,
		TextYAlignment = Enum.TextYAlignment.Center,
	}, root)
end

local function makeInput(order, height, text, placeholder, multiline)
	return make("TextBox", {
		BackgroundColor3 = Color3.fromRGB(30, 30, 34),
		BorderColor3 = Color3.fromRGB(58, 58, 64),
		ClearTextOnFocus = false,
		Font = Enum.Font.Code,
		LayoutOrder = order,
		MultiLine = multiline or false,
		PlaceholderColor3 = Color3.fromRGB(125, 125, 132),
		PlaceholderText = placeholder,
		Size = UDim2.new(1, 0, 0, height),
		Text = text or "",
		TextColor3 = Color3.fromRGB(245, 245, 248),
		TextSize = 13,
		TextWrapped = multiline or false,
		TextXAlignment = Enum.TextXAlignment.Left,
		TextYAlignment = multiline and Enum.TextYAlignment.Top or Enum.TextYAlignment.Center,
	}, root)
end

makeLabel("URL de NexDesk (HTTPS en ligne, localhost en développement)", 2)
local urlInput = makeInput(
	3,
	32,
	plugin:GetSetting("NexDeskUrl") or "https://nexdesk-ai-two.vercel.app",
	"https://nexdesk-ai-two.vercel.app/",
	false
)

makeLabel("Jeton de connexion (créé dans Dashboard > Plugin)", 4)
local tokenInput = makeInput(5, 32, plugin:GetSetting("NexDeskToken") or "", "nxd_...", false)

makeLabel("Service par défaut — Workspace pour les bâtiments et véhicules", 6)
local serviceInput = makeInput(
	7,
	32,
	plugin:GetSetting("NexDeskTargetService") or "Workspace",
	"Workspace",
	false
)

makeLabel("Décris ce que tu veux créer", 8)
local promptInput = makeInput(
	9,
	140,
	"",
	"Exemple : crée une maison moderne détaillée, avec intérieur, fenêtres et éclairage. Ou un châssis de voiture avec quatre roues et une VehicleSeat.",
	true
)

local createButton = make("TextButton", {
	AutoButtonColor = true,
	BackgroundColor3 = Color3.fromRGB(210, 45, 54),
	BorderSizePixel = 0,
	Font = Enum.Font.GothamBold,
	LayoutOrder = 10,
	Size = UDim2.new(1, 0, 0, 38),
	Text = "Créer dans Roblox Studio",
	TextColor3 = Color3.fromRGB(255, 255, 255),
	TextSize = 14,
}, root)
make("UICorner", { CornerRadius = UDim.new(0, 7) }, createButton)

local statusLabel = make("TextLabel", {
	BackgroundTransparency = 1,
	Font = Enum.Font.Gotham,
	LayoutOrder = 11,
	Size = UDim2.new(1, 0, 0, 82),
	Text = "Crée des maps, bâtiments et systèmes sur plusieurs services. Les objets existants ne sont pas supprimés ; les scripts sont insérés sans être exécutés.",
	TextColor3 = Color3.fromRGB(165, 165, 173),
	TextSize = 12,
	TextWrapped = true,
	TextXAlignment = Enum.TextXAlignment.Left,
	TextYAlignment = Enum.TextYAlignment.Top,
}, root)

local allowedServices = {
	Workspace = true,
	ServerScriptService = true,
	StarterGui = true,
	ReplicatedStorage = true,
	ServerStorage = true,
	StarterPack = true,
	StarterPlayer = true,
	Lighting = true,
	SoundService = true,
	Teams = true,
}

local allowedClasses = {
	Folder = true,
	Model = true,
	Part = true,
	WedgePart = true,
	CornerWedgePart = true,
	TrussPart = true,
	Seat = true,
	VehicleSeat = true,
	WeldConstraint = true,
	HingeConstraint = true,
	SpawnLocation = true,
	Attachment = true,
	PointLight = true,
	SpotLight = true,
	SurfaceLight = true,
	ProximityPrompt = true,
	ClickDetector = true,
	Sound = true,
	Decal = true,
	Texture = true,
	Highlight = true,
	RemoteEvent = true,
	RemoteFunction = true,
	BindableEvent = true,
	BindableFunction = true,
	ScreenGui = true,
	BillboardGui = true,
	SurfaceGui = true,
	Frame = true,
	TextLabel = true,
	TextButton = true,
	TextBox = true,
	ScrollingFrame = true,
	UICorner = true,
	UIStroke = true,
	UIListLayout = true,
	UIPadding = true,
	IntValue = true,
	NumberValue = true,
	StringValue = true,
	BoolValue = true,
	ObjectValue = true,
	Configuration = true,
	StarterPlayerScripts = true,
	StarterCharacterScripts = true,
	Script = true,
	LocalScript = true,
	ModuleScript = true,
}

local allowedProperties = {
	Part = { Anchored = true, CanCollide = true, CanTouch = true, CanQuery = true, CastShadow = true, Size = true, Position = true, Orientation = true, Color = true, Material = true, Transparency = true, Reflectance = true, Shape = true },
	WedgePart = { Anchored = true, CanCollide = true, CanTouch = true, CanQuery = true, CastShadow = true, Size = true, Position = true, Orientation = true, Color = true, Material = true, Transparency = true, Reflectance = true },
	CornerWedgePart = { Anchored = true, CanCollide = true, CanTouch = true, CanQuery = true, CastShadow = true, Size = true, Position = true, Orientation = true, Color = true, Material = true, Transparency = true, Reflectance = true },
	TrussPart = { Anchored = true, CanCollide = true, CanTouch = true, CanQuery = true, Size = true, Position = true, Orientation = true, Color = true, Material = true, Transparency = true },
	Seat = { Anchored = true, CanCollide = true, CanTouch = true, CanQuery = true, Size = true, Position = true, Orientation = true, Color = true, Material = true, Transparency = true },
	VehicleSeat = { Anchored = true, CanCollide = true, CanTouch = true, CanQuery = true, Size = true, Position = true, Orientation = true, Color = true, Material = true, Transparency = true, MaxSpeed = true, Torque = true, TurnSpeed = true },
	WeldConstraint = { Enabled = true, Part0 = true, Part1 = true },
	HingeConstraint = { Enabled = true, Attachment0 = true, Attachment1 = true, ActuatorType = true, AngularVelocity = true, MotorMaxTorque = true, ServoMaxTorque = true, TargetAngle = true, LimitsEnabled = true, LowerAngle = true, UpperAngle = true },
	SpawnLocation = { Anchored = true, CanCollide = true, CanTouch = true, CanQuery = true, Size = true, Position = true, Orientation = true, Color = true, Material = true, Transparency = true, Neutral = true, Duration = true },
	Attachment = { Position = true, Orientation = true, Axis = true, SecondaryAxis = true },
	PointLight = { Enabled = true, Color = true, Brightness = true, Range = true, Shadows = true },
	SpotLight = { Enabled = true, Color = true, Brightness = true, Range = true, Shadows = true, Angle = true, Face = true },
	SurfaceLight = { Enabled = true, Color = true, Brightness = true, Range = true, Shadows = true, Angle = true, Face = true },
	ProximityPrompt = { ActionText = true, ObjectText = true, HoldDuration = true, MaxActivationDistance = true, RequiresLineOfSight = true, Enabled = true },
	ClickDetector = { MaxActivationDistance = true },
	Sound = { SoundId = true, Volume = true, PlaybackSpeed = true, Looped = true, RollOffMaxDistance = true },
	Decal = { Texture = true, Face = true, Transparency = true, Color3 = true },
	Texture = { Texture = true, Face = true, Transparency = true, Color3 = true, StudsPerTileU = true, StudsPerTileV = true },
	Highlight = { Enabled = true, FillColor = true, FillTransparency = true, OutlineColor = true, OutlineTransparency = true },
	ScreenGui = { ResetOnSpawn = true, IgnoreGuiInset = true, DisplayOrder = true, ZIndexBehavior = true },
	Frame = { Size = true, Position = true, AnchorPoint = true, BackgroundColor3 = true, BackgroundTransparency = true, BorderSizePixel = true, Visible = true, Rotation = true, ClipsDescendants = true, Active = true, Draggable = true },
	BillboardGui = { Size = true, StudsOffset = true, AlwaysOnTop = true, Enabled = true, LightInfluence = true, MaxDistance = true },
	SurfaceGui = { CanvasSize = true, Face = true, AlwaysOnTop = true, Enabled = true, LightInfluence = true },
	TextLabel = { Size = true, Position = true, AnchorPoint = true, BackgroundColor3 = true, BackgroundTransparency = true, BorderSizePixel = true, Visible = true, Text = true, TextColor3 = true, TextSize = true, TextScaled = true, TextWrapped = true, Font = true, FontFace = true, TextXAlignment = true, TextYAlignment = true },
	TextButton = { Size = true, Position = true, AnchorPoint = true, BackgroundColor3 = true, BackgroundTransparency = true, BorderSizePixel = true, Visible = true, Text = true, TextColor3 = true, TextSize = true, TextScaled = true, TextWrapped = true, Font = true, FontFace = true, TextXAlignment = true, TextYAlignment = true, AutoButtonColor = true },
	TextBox = { Size = true, Position = true, AnchorPoint = true, BackgroundColor3 = true, BackgroundTransparency = true, BorderSizePixel = true, Visible = true, Text = true, TextColor3 = true, TextSize = true, TextScaled = true, TextWrapped = true, Font = true, FontFace = true, TextXAlignment = true, TextYAlignment = true, PlaceholderText = true, PlaceholderColor3 = true, ClearTextOnFocus = true },
	ScrollingFrame = { Size = true, Position = true, AnchorPoint = true, BackgroundColor3 = true, BackgroundTransparency = true, BorderSizePixel = true, Visible = true, Rotation = true, ClipsDescendants = true, CanvasSize = true, CanvasPosition = true, AutomaticCanvasSize = true, ScrollingDirection = true, ScrollBarThickness = true, ScrollBarImageColor3 = true, ScrollBarImageTransparency = true },
	UICorner = { CornerRadius = true },
	UIStroke = { Color = true, Thickness = true, Transparency = true },
	UIListLayout = { FillDirection = true, HorizontalAlignment = true, VerticalAlignment = true, SortOrder = true, Padding = true },
	UIPadding = { PaddingLeft = true, PaddingRight = true, PaddingTop = true, PaddingBottom = true },
	IntValue = { Value = true },
	NumberValue = { Value = true },
	StringValue = { Value = true },
	BoolValue = { Value = true },
	ObjectValue = { Value = true },
}

local allowedEnums = {
	Material = true,
	PartType = true,
	NormalId = true,
	ActuatorType = true,
	Font = true,
	AutomaticSize = true,
	ZIndexBehavior = true,
	TextXAlignment = true,
	TextYAlignment = true,
	ScrollingDirection = true,
	FillDirection = true,
	HorizontalAlignment = true,
	VerticalAlignment = true,
	SortOrder = true,
}

local enumAliases = {
	Material = {
		CorrugatedMetal = "CorrodedMetal",
	},
}

local function decodeProperty(value, instancesById)
	if type(value) ~= "table" then
		return value
	end

	if value.type == "NodeRef" then
		local referencedInstance = instancesById[value.id]
		if not referencedInstance then
			error("Référence d’objet introuvable : " .. tostring(value.id))
		end
		return referencedInstance
	elseif value.type == "Vector2" then
		return Vector2.new(value.x, value.y)
	elseif value.type == "Vector3" then
		return Vector3.new(value.x, value.y, value.z)
	elseif value.type == "Color3" then
		return Color3.new(value.r, value.g, value.b)
	elseif value.type == "UDim" then
		return UDim.new(value.scale, value.offset)
	elseif value.type == "UDim2" then
		return UDim2.new(value.xScale, value.xOffset, value.yScale, value.yOffset)
	elseif value.type == "Enum" and allowedEnums[value.enumType] then
		local enumName = enumAliases[value.enumType] and enumAliases[value.enumType][value.name] or value.name
		local success, enumItem = pcall(function()
			return Enum[value.enumType][enumName]
		end)
		if not success or not enumItem then
			error(("Valeur d’énumération Roblox invalide : %s.%s"):format(
				tostring(value.enumType),
				tostring(value.name)
			))
		end
		return enumItem
	end

	error("Type de propriété non pris en charge.")
end

local function decodeFontFace(value)
	local fontName
	if type(value) == "string" then
		fontName = value
	elseif type(value) == "table" and value.type == "Enum" and value.enumType == "Font" then
		fontName = value.name
	end

	local fontEnum = fontName and Enum.Font[fontName]
	if not fontEnum then
		error("Police FontFace non prise en charge.")
	end
	return fontEnum
end

local function createProject(project, target)
	local created = {}
	local instancesById = {}

	local success, failure = pcall(function()
		for _, node in ipairs(project.nodes) do
			local isScript = node.kind == "script"
			local className = node.className
			if not allowedClasses[className] then
				error(
					"Classe Roblox non autorisée : "
						.. tostring(className)
						.. ". Télécharge la dernière version depuis Dashboard > Plugin."
				)
			end

			local instance = Instance.new(className)
			table.insert(created, instance)

			if isScript then
				instance.Source = node.source
			else
				local classProperties = allowedProperties[className] or {}
				for property, value in pairs(node.properties or {}) do
					if not classProperties[property] then
						error(
							("Propriété non autorisée : %s pour %s (%s)"):format(
								tostring(property),
								tostring(className),
								tostring(node.name)
							)
						)
					end
					if property ~= "FontFace" then
						instance[property] = decodeProperty(value, instancesById)
					end
				end
				if node.properties and node.properties.FontFace ~= nil then
					instance.Font = decodeFontFace(node.properties.FontFace)
				end
			end

			local parent = target
			if node.parentId then
				parent = instancesById[node.parentId]
				if not parent then
					error("Parent introuvable pour " .. tostring(node.name))
				end
			elseif node.service then
				if node.service == "StarterPlayerScripts" or node.service == "StarterCharacterScripts" then
					parent = game:GetService("StarterPlayer"):FindFirstChild(node.service)
					if not parent then
						error("Conteneur introuvable sous StarterPlayer : " .. node.service)
					end
				elseif allowedServices[node.service] then
					parent = game:GetService(node.service)
				else
					error("Service parent non autorisé : " .. tostring(node.service))
				end
			end

			instance.Name = node.name
			instance.Parent = parent
			instancesById[node.id] = instance
		end
	end)

	if not success then
		for index = #created, 1, -1 do
			created[index]:Destroy()
		end
		return false, tostring(failure)
	end

	return true, #created
end

local function setStatus(message, isError)
	statusLabel.Text = message
	statusLabel.TextColor3 = isError
		and Color3.fromRGB(255, 125, 125)
		or Color3.fromRGB(165, 220, 180)
end

local function saveSettings()
	plugin:SetSetting("NexDeskUrl", urlInput.Text)
	plugin:SetSetting("NexDeskToken", tokenInput.Text)
	plugin:SetSetting("NexDeskTargetService", serviceInput.Text)
end

urlInput.FocusLost:Connect(saveSettings)
tokenInput.FocusLost:Connect(saveSettings)
serviceInput.FocusLost:Connect(saveSettings)

button.Click:Connect(function()
	widget.Enabled = not widget.Enabled
end)

createButton.Activated:Connect(function()
	local baseUrl = urlInput.Text:match("^%s*(.-)%s*$")
	baseUrl = baseUrl:gsub("/+$", "")
	local token = tokenInput.Text
	local targetServiceName = serviceInput.Text
	local prompt = promptInput.Text

	if baseUrl == "" or token == "" then
		setStatus("Renseigne l’URL de NexDesk et le jeton créé dans Dashboard > Plugin.", true)
		return
	end
	local isHttpsUrl = baseUrl:match("^https://[%w%.%-]+$") ~= nil
		or baseUrl:match("^https://[%w%.%-]+:%d+$") ~= nil
	local isLocalDevelopmentUrl = baseUrl == "http://localhost:3000"
		or baseUrl == "http://127.0.0.1:3000"
		or baseUrl:match("^http://192%.168%.%d+%.%d+:3000/?$") ~= nil
		or baseUrl:match("^http://10%.%d+%.%d+%.%d+:3000/?$") ~= nil
		or baseUrl:match("^http://172%.16%-31%.%d+%.%d+:3000/?$") ~= nil
	if not isHttpsUrl and not isLocalDevelopmentUrl then
		setStatus("Utilise une URL HTTPS pour NexDesk, ou http://localhost:3000 en développement.", true)
		return
	end
	if not allowedServices[targetServiceName] then
		setStatus("Service parent non autorisé. Utilise StarterGui, Workspace ou un service supporté.", true)
		return
	end
	if #prompt < 4 then
		setStatus("Décris ce que tu veux créer (au moins 4 caractères).", true)
		return
	end

	saveSettings()
	createButton.Active = false
	createButton.AutoButtonColor = false
	createButton.Text = "Génération en cours..."
	setStatus("NexDesk prépare le projet. Cela peut prendre quelques secondes.", false)

	local requestOk, responseOrError = pcall(function()
		return HttpService:RequestAsync({
			Url = baseUrl .. "/api/roblox-plugin/generate",
			Method = "POST",
			Headers = {
				["Content-Type"] = "application/json",
				["Authorization"] = "Bearer " .. token,
			},
			Body = HttpService:JSONEncode({
				prompt = prompt,
				targetService = targetServiceName,
			}),
		})
	end)

	createButton.Active = true
	createButton.AutoButtonColor = true
	createButton.Text = "Créer dans Roblox Studio"

	if not requestOk then
		local errorText = tostring(responseOrError)
		if errorText:match("ConnectFail") or errorText:match("HttpFromRoblox") then
			setStatus(
				"Connexion impossible. Vérifie que NexDesk tourne sur " .. baseUrl
					.. ", que les requêtes HTTP sont autorisées dans Studio "
					.. "(Game Settings > Security), puis autorise l’accès réseau.",
				true
			)
		else
			setStatus("Connexion à NexDesk impossible : " .. errorText, true)
		end
		return
	end

	local response = responseOrError
	local decodeOk, data = pcall(function()
		return HttpService:JSONDecode(response.Body)
	end)
	if not decodeOk or type(data) ~= "table" then
		setStatus("NexDesk a renvoyé une réponse illisible (HTTP " .. tostring(response.StatusCode) .. ").", true)
		return
	end

	if not response.Success then
		setStatus(tostring(data.error or ("Erreur HTTP " .. tostring(response.StatusCode))), true)
		return
	end
	if type(data.project) ~= "table" or type(data.project.nodes) ~= "table" then
		setStatus("NexDesk n’a pas renvoyé de projet Roblox valide.", true)
		return
	end

	local target = game:GetService(targetServiceName)
	local createdOk, result = createProject(data.project, target)
	if not createdOk then
		setStatus("Le projet n’a pas pu être ajouté : " .. result, true)
		return
	end

	setStatus(
		("Projet « %s » créé : %d objets ajoutés dans Roblox Studio. Les scripts sont insérés sans être exécutés."):format(
			tostring(data.project.name or "NexDesk"),
			result
		),
		false
	)
end)
