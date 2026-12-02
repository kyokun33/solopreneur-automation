extends Node2D
class_name OpenWorldMap

## TRUE 16-bit SNES JRPG Tile-Based Open World + Real Y-Sort 2.5D Objects & Physics Colliders!
## - No flat pasted AI images where heroes walk on treetops or into the sky!
## - Every tree, house, fence, rock, cliff, and river has REAL collision boxes.
## - Every tree canopy, house roof, and golden statue uses Y-Sort so heroes walk BEHIND roofs/leaves and IN FRONT of trunks!

const TILE := 48
const MAP_W := 60 # 2880 px wide
const MAP_H := 40 # 1920 px tall

# Tile IDs
const T_GRASS := 0
const T_ROAD := 1
const T_COBBLE := 2
const T_WATER := 3
const T_BRIDGE := 4
const T_DARK_GRASS := 5
const T_RUIN_STONE := 6
const T_CLIFF := 7

var grid: Array = [] # [y][x] -> tile id
var solid_rects: Array[Rect2] = []
var ground_tex: ImageTexture
var time_acc: float = 0.0

func build_overworld(entities_layer: Node2D) -> Dictionary:
	solid_rects.clear()
	grid.clear()
	for y in range(MAP_H):
		var row: Array[int] = []
		for x in range(MAP_W):
			row.append(T_GRASS)
		grid.append(row)

	# 1. Outer world mountain/forest cliff border (2 tiles thick — impossible to walk into sky!)
	for y in range(MAP_H):
		for x in range(MAP_W):
			if x <= 1 or x >= MAP_W - 2 or y <= 1 or y >= MAP_H - 2:
				grid[y][x] = T_CLIFF

	# 2. River running North-South at x=22..24 separating Mana Town (West) from Mana Forest (East)
	for y in range(2, MAP_H - 2):
		var rx := 22 + int(sin(float(y) * 0.25) * 1.5)
		for dx in range(3):
			if rx + dx < MAP_W - 2:
				grid[y][rx + dx] = T_WATER

	# 3. Mana Town Plaza (West-North: x=4..19, y=4..16)
	for y in range(5, 16):
		for x in range(4, 19):
			grid[y][x] = T_COBBLE

	# 4. Main Roads connecting Town -> Wooden Bridge -> Forest -> Waterfall Cave & Boss Sanctuary!
	# East road from Town across Bridge (y=10..12) to East Forest
	for x in range(18, 48):
		for dy in range(3):
			var cy := 10 + dy
			if grid[cy][x] == T_WATER:
				grid[cy][x] = T_BRIDGE
			else:
				grid[cy][x] = T_ROAD
	# South road from Town (x=10..12) to South Meadow
	for y in range(15, 33):
		for dx in range(3):
			grid[y][10 + dx] = T_ROAD
	# East-West southern road across Lower Bridge (y=28..30) to Ruins Sanctuary!
	for x in range(10, 49):
		for dy in range(3):
			var cy := 28 + dy
			if grid[cy][x] == T_WATER:
				grid[cy][x] = T_BRIDGE
			else:
				grid[cy][x] = T_ROAD
	# Forest North-South road connecting East Forest to Sanctuary (x=42..44)
	for y in range(10, 32):
		for dx in range(3):
			grid[y][42 + dx] = T_ROAD

	# 5. Deep Forest & Ancient Sanctuary biomes
	for y in range(2, 22):
		for x in range(26, MAP_W - 2):
			if grid[y][x] == T_GRASS:
				grid[y][x] = T_DARK_GRASS
	for y in range(22, MAP_H - 2):
		for x in range(36, MAP_W - 2):
			if grid[y][x] == T_GRASS or grid[y][x] == T_DARK_GRASS:
				grid[y][x] = T_RUIN_STONE

	# Bake crisp 16-bit pixel ground texture!
	_bake_ground_texture()

	# Add water & cliff colliders
	for y in range(MAP_H):
		for x in range(MAP_W):
			var t: int = grid[y][x]
			if t == T_WATER or t == T_CLIFF:
				solid_rects.append(Rect2(x * TILE, y * TILE, TILE, TILE))

	# 6. Spawn REAL Y-Sort 2.5D Buildings, Golden Statue, Trees, Rocks & Ruins!
	# Town Inn (x=6..9, y=5..7)
	_spawn_house(entities_layer, Vector2(7.5 * TILE, 7.5 * TILE), "🛏️ 여관", Color(0.76, 0.32, 0.22))
	# Town Item Shop (x=14..17, y=5..7)
	_spawn_house(entities_layer, Vector2(15.5 * TILE, 7.5 * TILE), "🏪 도구점", Color(0.24, 0.48, 0.78))
	# Golden Mana Goddess Statue in Town Center!
	_spawn_statue(entities_layer, Vector2(11.5 * TILE, 10.5 * TILE))
	# Field Golden Mana Statue in South Ruins!
	_spawn_statue(entities_layer, Vector2(31.5 * TILE, 26.5 * TILE))

	# Hand-placed + natural Y-Sort Trees (NEVER blocking roads, NEVER walkable on top!)
	var rng := RandomNumberGenerator.new()
	rng.seed = 19950930 # Seiken Densetsu 3 release date!
	for y in range(3, MAP_H - 3, 2):
		for x in range(3, MAP_W - 3, 2):
			var t: int = grid[y][x]
			if t == T_GRASS or t == T_DARK_GRASS:
				# Keep clear around Town & roads
				if x < 21 and y < 18:
					continue
				if _near_road_or_water(x, y):
					continue
				if rng.randf() < (0.42 if t == T_DARK_GRASS else 0.24):
					var jitter := Vector2(rng.randf_range(-12, 12), rng.randf_range(-10, 10))
					var pos := Vector2(x * TILE + 24, y * TILE + 24) + jitter
					_spawn_tree(entities_layer, pos, t == T_DARK_GRASS)
				elif rng.randf() < 0.14:
					var pos := Vector2(x * TILE + 24, y * TILE + 24)
					_spawn_rock(entities_layer, pos)
			elif t == T_RUIN_STONE and not _near_road_or_water(x, y):
				if rng.randf() < 0.12:
					_spawn_ruin_pillar(entities_layer, Vector2(x * TILE + 24, y * TILE + 24))

	queue_redraw()
	return {
		"world_size": Vector2(MAP_W * TILE, MAP_H * TILE),
		"town_spawn": Vector2(11.5 * TILE, 12.8 * TILE),
		"statue_pos": Vector2(11.5 * TILE, 10.8 * TILE),
		"field_statue_pos": Vector2(31.5 * TILE, 26.8 * TILE),
		"inn_pos": Vector2(7.5 * TILE, 8.6 * TILE),
		"shop_pos": Vector2(15.5 * TILE, 8.6 * TILE),
		"cave_door_pos": Vector2(49.0 * TILE, 8.0 * TILE),
		"boss_door_pos": Vector2(49.5 * TILE, 29.5 * TILE),
	}

func _near_road_or_water(tx: int, ty: int) -> bool:
	for dy in range(-2, 3):
		for dx in range(-2, 3):
			var nx := clampi(tx + dx, 0, MAP_W - 1)
			var ny := clampi(ty + dy, 0, MAP_H - 1)
			var t: int = grid[ny][nx]
			if t == T_ROAD or t == T_BRIDGE or t == T_WATER or t == T_COBBLE:
				return true
	return false

func _bake_ground_texture() -> void:
	# Render crisp 16-bit pixel terrain at 1/2 scale (1440x960) with Nearest filter for authentic SNES pixel density!
	var s := 24 # pixels per tile in baked image -> scaled x2 = 48px
	var img := Image.create(MAP_W * s, MAP_H * s, false, Image.FORMAT_RGBA8)
	var rng := RandomNumberGenerator.new()
	rng.seed = 42

	for ty in range(MAP_H):
		for tx in range(MAP_W):
			var t: int = grid[ty][tx]
			var bx := tx * s
			var by := ty * s
			var base_col := Color(0.24, 0.62, 0.26)
			match t:
				T_GRASS: base_col = Color(0.28, 0.68, 0.28)
				T_DARK_GRASS: base_col = Color(0.18, 0.48, 0.24)
				T_ROAD: base_col = Color(0.76, 0.62, 0.38)
				T_COBBLE: base_col = Color(0.68, 0.64, 0.54)
				T_WATER: base_col = Color(0.14, 0.48, 0.78)
				T_BRIDGE: base_col = Color(0.54, 0.34, 0.18)
				T_RUIN_STONE: base_col = Color(0.56, 0.56, 0.60)
				T_CLIFF: base_col = Color(0.24, 0.22, 0.20)
			img.fill_rect(Rect2i(bx, by, s, s), base_col)

			# Pixel art tile details (grass blades, flowers, cobblestones, water ripples, bridge planks!)
			if t == T_GRASS or t == T_DARK_GRASS:
				for _i in range(6):
					var px := bx + rng.randi_range(1, s - 3)
					var py := by + rng.randi_range(1, s - 3)
					var blade := base_col.lightened(0.16) if rng.randf() < 0.5 else base_col.darkened(0.16)
					img.fill_rect(Rect2i(px, py, 2, 2), blade)
				if rng.randf() < 0.22:
					var fcol := Color(1.0, 0.92, 0.32) if rng.randf() < 0.5 else Color(0.98, 0.52, 0.65)
					img.fill_rect(Rect2i(bx + rng.randi_range(4, s - 6), by + rng.randi_range(4, s - 6), 3, 3), fcol)
			elif t == T_COBBLE or t == T_RUIN_STONE:
				var line_c := base_col.darkened(0.22)
				img.fill_rect(Rect2i(bx, by, s, 1), line_c)
				img.fill_rect(Rect2i(bx, by + s / 2, s, 1), line_c)
				img.fill_rect(Rect2i(bx + s / 2, by, 1, s / 2), line_c)
				img.fill_rect(Rect2i(bx + s / 4, by + s / 2, 1, s / 2), line_c)
			elif t == T_ROAD:
				for _i in range(5):
					img.fill_rect(Rect2i(bx + rng.randi_range(2, s - 4), by + rng.randi_range(2, s - 4), 2, 2), base_col.darkened(0.14))
			elif t == T_WATER:
				img.fill_rect(Rect2i(bx + 3, by + 6, 8, 2), Color(0.55, 0.85, 1.0))
				img.fill_rect(Rect2i(bx + 11, by + 16, 9, 2), Color(0.45, 0.78, 0.98))
			elif t == T_BRIDGE:
				for py in range(0, s, 6):
					img.fill_rect(Rect2i(bx, by + py, s, 1), Color(0.32, 0.18, 0.08))
				img.fill_rect(Rect2i(bx, by, s, 3), Color(0.42, 0.24, 0.12))
				img.fill_rect(Rect2i(bx, by + s - 3, s, 3), Color(0.42, 0.24, 0.12))
			elif t == T_CLIFF:
				img.fill_rect(Rect2i(bx + 2, by + 2, s - 4, s / 2), Color(0.36, 0.33, 0.30))
				img.fill_rect(Rect2i(bx, by + s - 3, s, 3), Color(0.12, 0.10, 0.10))

	ground_tex = ImageTexture.create_from_image(img)

func _spawn_tree(parent: Node2D, pos: Vector2, deep: bool) -> void:
	# Trunk collider at base (solid!), leafy canopy rises UP above Y so hero walks BEHIND canopy!
	solid_rects.append(Rect2(pos.x - 16, pos.y - 14, 32, 24))
	var node := Node2D.new()
	node.position = pos
	node.draw.connect(func():
		# Ground shadow
		node.draw_circle(Vector2(0, 4), 26.0, Color(0, 0, 0, 0.28))
		# Bark trunk
		node.draw_rect(Rect2(-11, -24, 22, 28), Color(0.42, 0.25, 0.12))
		node.draw_rect(Rect2(-7, -24, 6, 26), Color(0.52, 0.33, 0.17))
		# Lush layered 16-bit canopy (rises high above Y=0 -> real 2.5D depth!)
		var c1 := Color(0.10, 0.34, 0.16) if deep else Color(0.14, 0.44, 0.18)
		var c2 := Color(0.16, 0.50, 0.22) if deep else Color(0.24, 0.64, 0.24)
		var c3 := Color(0.28, 0.68, 0.30) if deep else Color(0.42, 0.82, 0.32)
		node.draw_circle(Vector2(-18, -42), 24.0, c1)
		node.draw_circle(Vector2(18, -42), 24.0, c1)
		node.draw_circle(Vector2(0, -56), 28.0, c1)
		node.draw_circle(Vector2(-14, -48), 20.0, c2)
		node.draw_circle(Vector2(14, -48), 20.0, c2)
		node.draw_circle(Vector2(0, -64), 24.0, c2)
		node.draw_circle(Vector2(-6, -70), 14.0, c3)
		node.draw_circle(Vector2(10, -60), 12.0, c3)
	)
	parent.add_child(node)

func _spawn_rock(parent: Node2D, pos: Vector2) -> void:
	solid_rects.append(Rect2(pos.x - 18, pos.y - 14, 36, 26))
	var node := Node2D.new()
	node.position = pos
	node.draw.connect(func():
		node.draw_circle(Vector2(0, 6), 18.0, Color(0, 0, 0, 0.26))
		node.draw_circle(Vector2(0, -6), 18.0, Color(0.45, 0.47, 0.50))
		node.draw_circle(Vector2(-4, -10), 12.0, Color(0.62, 0.64, 0.68))
		node.draw_circle(Vector2(6, -12), 7.0, Color(0.25, 0.58, 0.26)) # moss
	)
	parent.add_child(node)

func _spawn_ruin_pillar(parent: Node2D, pos: Vector2) -> void:
	solid_rects.append(Rect2(pos.x - 18, pos.y - 16, 36, 28))
	var node := Node2D.new()
	node.position = pos
	node.draw.connect(func():
		node.draw_rect(Rect2(-18, -6, 36, 14), Color(0, 0, 0, 0.3))
		node.draw_rect(Rect2(-16, -68, 32, 72), Color(0.76, 0.75, 0.70))
		node.draw_rect(Rect2(-20, -74, 40, 12), Color(0.88, 0.87, 0.82))
		node.draw_rect(Rect2(-16, -68, 32, 72), Color(0.32, 0.32, 0.34), false, 2.0)
	)
	parent.add_child(node)

func _spawn_house(parent: Node2D, pos: Vector2, sign_text: String, roof_col: Color) -> void:
	# House base footprint is SOLID (cannot walk through walls or climb roof!)
	solid_rects.append(Rect2(pos.x - 84, pos.y - 84, 168, 84))
	var node := Node2D.new()
	node.position = pos
	node.draw.connect(func():
		# Shadow
		node.draw_rect(Rect2(-88, -12, 176, 22), Color(0, 0, 0, 0.3))
		# Stone/Timber Wall
		node.draw_rect(Rect2(-82, -78, 164, 78), Color(0.86, 0.80, 0.66))
		node.draw_rect(Rect2(-82, -78, 164, 78), Color(0.32, 0.20, 0.12), false, 4.0)
		# Door
		node.draw_rect(Rect2(-18, -42, 36, 42), Color(0.36, 0.22, 0.12))
		node.draw_rect(Rect2(-14, -38, 28, 38), Color(0.22, 0.13, 0.07))
		# Windows
		node.draw_rect(Rect2(-64, -54, 28, 24), Color(1.0, 0.86, 0.42))
		node.draw_rect(Rect2(36, -54, 28, 24), Color(1.0, 0.86, 0.42))
		# Pitched 16-bit Roof rising high above wall!
		var pts := PackedVector2Array([Vector2(-96, -74), Vector2(0, -138), Vector2(96, -74)])
		node.draw_colored_polygon(pts, roof_col)
		node.draw_polyline(PackedVector2Array([Vector2(-96, -74), Vector2(0, -138), Vector2(96, -74), Vector2(-96, -74)]), roof_col.darkened(0.35), 3.0)
	)
	var lbl := Label.new()
	lbl.text = sign_text
	lbl.position = Vector2(-34, -122)
	lbl.add_theme_color_override("font_color", Color(1.0, 0.96, 0.72))
	node.add_child(lbl)
	parent.add_child(node)

func _spawn_statue(parent: Node2D, pos: Vector2) -> void:
	solid_rects.append(Rect2(pos.x - 24, pos.y - 22, 48, 32))
	var node := Node2D.new()
	node.position = pos
	node.draw.connect(func():
		node.draw_circle(Vector2(0, 6), 28.0, Color(1.0, 0.92, 0.35, 0.25))
		# Marble Pedestal
		node.draw_rect(Rect2(-24, -22, 48, 28), Color(0.82, 0.80, 0.75))
		node.draw_rect(Rect2(-24, -22, 48, 28), Color(0.35, 0.34, 0.32), false, 2.0)
		# Golden Goddess Statue + Wings!
		node.draw_colored_polygon(PackedVector2Array([Vector2(-26, -68), Vector2(-8, -50), Vector2(-18, -36)]), Color(1.0, 0.86, 0.25))
		node.draw_colored_polygon(PackedVector2Array([Vector2(26, -68), Vector2(8, -50), Vector2(18, -36)]), Color(1.0, 0.86, 0.25))
		node.draw_rect(Rect2(-10, -64, 20, 42), Color(0.98, 0.82, 0.22))
		node.draw_circle(Vector2(0, -72), 10.0, Color(1.0, 0.92, 0.42))
	)
	parent.add_child(node)

func resolve_collision(pos: Vector2, radius: float = 14.0) -> Vector2:
	var p := Vector2(
		clampf(pos.x, TILE * 2.2, (MAP_W - 2.2) * TILE),
		clampf(pos.y, TILE * 2.2, (MAP_H - 2.2) * TILE)
	)
	for rect in solid_rects:
		var exp_r := rect.grow(radius)
		if exp_r.has_point(p):
			var c := exp_r.get_center()
			var d := p - c
			var hw := exp_r.size.x * 0.5
			var hh := exp_r.size.y * 0.5
			var px := hw - absf(d.x)
			var py := hh - absf(d.y)
			if px < py:
				p.x = c.x + (hw if d.x >= 0.0 else -hw)
			else:
				p.y = c.y + (hh if d.y >= 0.0 else -hh)
	return p

func _draw() -> void:
	if ground_tex:
		draw_texture_rect(ground_tex, Rect2(0, 0, MAP_W * TILE, MAP_H * TILE), false)
