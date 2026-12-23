-- Membuat level, musuh, dan peluru
local Players = game:GetService("Players")
local RunService = game:GetService("RunService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local shoot = Instance.new("RemoteEvent")
shoot.Name = "Shoot"
shoot.Parent = ReplicatedStorage

local level = Instance.new("Folder")
level.Name = "Level"
level.Parent = workspace
local enemies = Instance.new("Folder")
enemies.Name = "Enemies"
enemies.Parent = workspace

local function part(parent, size, pos, color, material, collide)
	local p = Instance.new("Part")
	p.Anchored = true
	p.Size = size
	p.Position = pos
	p.Color = color
	p.Material = material or Enum.Material.SmoothPlastic
	p.CanCollide = collide ~= false
	p.TopSurface = Enum.SurfaceType.Smooth
	p.Parent = parent
	return p
end

-- tanah, pembatas, platform, dan pohon
part(level, Vector3.new(440, 4, 12), Vector3.new(190, -2, 0), Color3.fromRGB(90, 61, 40), Enum.Material.Ground)
part(level, Vector3.new(440, 0.4, 12), Vector3.new(190, 0.2, 0), Color3.fromRGB(79, 138, 58), Enum.Material.Grass)
for _, x in ipairs({-30, 410}) do
	local wall = part(level, Vector3.new(2, 60, 12), Vector3.new(x, 30, 0), Color3.new(0, 0, 0))
	wall.Transparency = 1
end
for _, x in ipairs({50, 130, 220, 300}) do
	part(level, Vector3.new(16, 1, 8), Vector3.new(x, 7, 0), Color3.fromRGB(168, 113, 47), Enum.Material.WoodPlanks)
end
for x = -20, 400, 18 do
	part(level, Vector3.new(2, 18, 2), Vector3.new(x, 9, -18), Color3.fromRGB(80, 55, 35), Enum.Material.Wood, false)
	part(level, Vector3.new(12, 6, 6), Vector3.new(x, 20, -18), Color3.fromRGB(47, 90, 50), Enum.Material.Grass, false)
end

local spawnPoint = Instance.new("SpawnLocation")
spawnPoint.Anchored = true
spawnPoint.Size = Vector3.new(6, 1, 6)
spawnPoint.Position = Vector3.new(0, 0.5, 0)
spawnPoint.Transparency = 1
spawnPoint.CanCollide = false
spawnPoint.Parent = level

-- musuh
local function makeEnemy(x)
	local m = Instance.new("Model")
	m.Name = "Musuh"
	local body = part(m, Vector3.new(2.5, 3, 2), Vector3.new(x, 3.5, 0), Color3.fromRGB(91, 107, 122), nil, false)
	body.Name = "Body"
	part(m, Vector3.new(1.8, 1.8, 1.8), Vector3.new(x, 5.9, 0), Color3.fromRGB(217, 154, 104), nil, false)
	part(m, Vector3.new(2, 0.5, 2), Vector3.new(x, 6.9, 0), Color3.fromRGB(45, 55, 66), nil, false)
	part(m, Vector3.new(1.6, 2, 1.6), Vector3.new(x, 1, 0), Color3.fromRGB(58, 45, 34), nil, false)
	m.PrimaryPart = body
	m:SetAttribute("Darah", 3)
	m:SetAttribute("Asal", x)
	m.Parent = enemies
end
for x = 45, 390, 30 do
	makeEnemy(x)
end

Players.PlayerAdded:Connect(function(player)
	local stats = Instance.new("Folder")
	stats.Name = "leaderstats"
	stats.Parent = player
	local score = Instance.new("IntValue")
	score.Name = "Skor"
	score.Parent = stats
end)

local bullets = {}
local lastShot = {}

shoot.OnServerEvent:Connect(function(player, direction)
	local char = player.Character
	local root = char and char:FindFirstChild("HumanoidRootPart")
	local hum = char and char:FindFirstChildOfClass("Humanoid")
	if not root or not hum or hum.Health <= 0 then return end
	if direction ~= "left" and direction ~= "right" and direction ~= "up" then return end
	if os.clock() - (lastShot[player] or 0) < 0.18 then return end
	lastShot[player] = os.clock()
	local dir = Vector3.new(0, 1, 0)
	if direction == "left" then dir = Vector3.new(-1, 0, 0) end
	if direction == "right" then dir = Vector3.new(1, 0, 0) end
	local size = direction == "up" and Vector3.new(0.4, 1.4, 0.4) or Vector3.new(1.4, 0.4, 0.4)
	local b = part(workspace, size, root.Position + dir * 2.5, Color3.fromRGB(255, 230, 90), Enum.Material.Neon, false)
	table.insert(bullets, {part = b, dir = dir, player = player, life = 0.8})
end)

Players.PlayerRemoving:Connect(function(player)
	lastShot[player] = nil
end)

local lastHit = {}

RunService.Heartbeat:Connect(function(dt)
	-- gerakkan peluru
	local params = RaycastParams.new()
	params.FilterType = Enum.RaycastFilterType.Include
	params.FilterDescendantsInstances = {enemies, level}
	for i = #bullets, 1, -1 do
		local b = bullets[i]
		local move = b.dir * 90 * dt
		local result = workspace:Raycast(b.part.Position - b.dir, move + b.dir, params)
		b.part.Position = b.part.Position + move
		b.life = b.life - dt
		local used = b.life <= 0
		if result and result.Instance.CanCollide then used = true end
		local enemy = result and result.Instance.Parent
		if enemy and enemy.Parent == enemies then
			used = true
			local hp = enemy:GetAttribute("Darah") - 1
			enemy:SetAttribute("Darah", hp)
			if hp <= 0 then
				local x = enemy:GetAttribute("Asal")
				enemy:Destroy()
				local stats = b.player:FindFirstChild("leaderstats")
				if stats then stats.Skor.Value = stats.Skor.Value + 100 end
				task.delay(10, makeEnemy, x)
			end
		end
		if used then
			b.part:Destroy()
			table.remove(bullets, i)
		end
	end
	-- musuh mengejar pemain terdekat
	for _, enemy in ipairs(enemies:GetChildren()) do
		local pos = enemy.PrimaryPart.Position
		local best, bestDistance = nil, 45
		for _, player in ipairs(Players:GetPlayers()) do
			local char = player.Character
			local root = char and char:FindFirstChild("HumanoidRootPart")
			local hum = char and char:FindFirstChildOfClass("Humanoid")
			if root and hum and hum.Health > 0 then
				local d = math.abs(root.Position.X - pos.X)
				if d < bestDistance then best, bestDistance = root, d end
				if (root.Position - pos).Magnitude < 3.5 and os.clock() - (lastHit[player] or 0) > 1 then
					lastHit[player] = os.clock()
					hum:TakeDamage(25)
				end
			end
		end
		if best and bestDistance > 1 then
			local step = math.sign(best.Position.X - pos.X) * 7 * dt
			enemy:PivotTo(enemy:GetPivot() + Vector3.new(step, 0, 0))
		end
	end
end)
