-- Kamera samping dan kontrol gaya run-and-gun
local Players = game:GetService("Players")
local RunService = game:GetService("RunService")
local UserInputService = game:GetService("UserInputService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local StarterGui = game:GetService("StarterGui")

local player = Players.LocalPlayer
local shoot = ReplicatedStorage:WaitForChild("Shoot")
local controls = require(player:WaitForChild("PlayerScripts"):WaitForChild("PlayerModule")):GetControls()

local function held(...)
	for _, key in ipairs({...}) do
		if UserInputService:IsKeyDown(key) then return true end
	end
	return false
end

local facing = 1
local cooldown = 0

local gui = Instance.new("ScreenGui")
gui.ResetOnSpawn = false
gui.Parent = player:WaitForChild("PlayerGui")
local help = Instance.new("TextLabel")
help.Size = UDim2.new(1, 0, 0, 28)
help.Position = UDim2.new(0, 0, 1, -32)
help.BackgroundTransparency = 0.5
help.BackgroundColor3 = Color3.new(0, 0, 0)
help.TextColor3 = Color3.new(1, 1, 1)
help.TextSize = 16
help.Text = "A / D = jalan    SPASI = lompat    Klik kiri atau J = tembak    W = bidik ke atas"
help.Parent = gui

RunService:BindToRenderStep("LaskarRimba", Enum.RenderPriority.Camera.Value + 1, function(dt)
	local char = player.Character
	local root = char and char:FindFirstChild("HumanoidRootPart")
	local hum = char and char:FindFirstChildOfClass("Humanoid")
	if not root or not hum then return end
	controls:Disable()

	local dir = 0
	if held(Enum.KeyCode.D, Enum.KeyCode.Right) then dir = dir + 1 end
	if held(Enum.KeyCode.A, Enum.KeyCode.Left) then dir = dir - 1 end
	if dir ~= 0 then facing = dir end
	hum:Move(Vector3.new(dir, 0, 0), false)
	if held(Enum.KeyCode.Space) then hum.Jump = true end

	-- jaga pemain tetap di satu garis
	if math.abs(root.Position.Z) > 0.2 then
		root.CFrame = root.CFrame - Vector3.new(0, 0, root.Position.Z)
	end

	local camera = workspace.CurrentCamera
	camera.CameraType = Enum.CameraType.Scriptable
	local focus = Vector3.new(root.Position.X + 6, 9, 0)
	camera.CFrame = CFrame.new(focus + Vector3.new(0, 3, 44), focus)

	cooldown = cooldown - dt
	local firing = held(Enum.KeyCode.J) or UserInputService:IsMouseButtonPressed(Enum.UserInputType.MouseButton1)
	if firing and cooldown <= 0 then
		cooldown = 0.2
		if held(Enum.KeyCode.W, Enum.KeyCode.Up) then
			shoot:FireServer("up")
		else
			root.CFrame = CFrame.lookAt(root.Position, root.Position + Vector3.new(facing, 0, 0))
			shoot:FireServer(facing > 0 and "right" or "left")
		end
	end
end)
