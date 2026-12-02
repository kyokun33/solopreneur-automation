extends Node2D
class_name OpenWorldMap

## 2x LARGER Seamless 16-bit SNES Open World (5760 x 3840 = 120 x 80 tiles!)
## Uses REAL 16-bit pixel art sprites for every tree, house, golden statue & ruin pillar
## with authentic Y-Sort depth (walk behind tree leaves & roofs!) and solid base collision!

const Loader := preload("res://scripts/core/AssetLoader.gd")

const TILE := 48
const MAP_W := 120 # 5760 px wide (2x larger!)
const MAP_H := 80  # 3840 px tall (2x larger!)

const T_GRASS := 0
const T_ROAD := 1
const T_COBBLE := 2
const T_WATER := 3
const T_BRIDGE := 4
const T_DARK_GRASS := 5
const T_RUIN_STONE := 6
const T_CLIFF := 7

var grid: Array = []
var solid_rects: Array[Rect2] = []
var ground_tex: ImageTexture

var tex_tree: Texture2D
var tex_house: Texture2D
var tex_statue: Texture2D
var tex_pillar: Texture2D

func build_overworld(entities_layer: Node2D) -> Dictionary:
	tex_tree = Loader.load_tex("res://assets/sprites/prop_tree.png")
	tex_house = Loader.load_tex("res://assets/sprites/prop_house.png")
	tex_statue = Loader.load_tex("res://assets/sprites/prop_statue.png")
	tex_pillar = Loader.load_tex("res://assets/sprites/prop_pillar.png")

	solid_rects.clear()
	grid.clear()
	for y in range(MAP_H):
		var row: Array[int] = []
		for x in range(MAP_W):
			row.append(T_GRASS)
		grid.append(row)

	# 1. Outer mountain/cliff border (3 tiles thick)
	for y in range(MAP_H):
		for x in range(MAP_W):
			if x <= 2 or x >= MAP_W - 3 or y <= 2 or y >= MAP_H - 3:
				grid[y][x] = T_CLIFF

	# 2. Winding Crystal River North-South around x=36..39 & East River around x=82..84
	for y in range(3, MAP_H - 3):
		var rx1 := 36 + int(sin(float(y) * 0.14) * 3.0)
		for dx in range(4):
			grid[y][rx1 + dx] = T_WATER
		if y < 52:
			var rx2 := 82 + int(cos(float(y) * 0.16) * 2.5)
			for dx in range(3):
				grid[y][rx2 + dx] = T_WATER

	# 3. Mana Capital Town Plaza (West-North: x=6..30, y=6..26)
	for y in range(6, 26):
		for x in range(6, 30):
			grid[y][x] = T_COBBLE

	# 4. Grand Connected Road Network across the entire 5760x3840 continent!
	# Main East-West Highway (y=15..18) from Town -> West Bridge -> Rabite Forest -> East Bridge -> Waterfall Valley
	for x in range(28, 106):
		for dy in range(4):
			var cy := 15 + dy
			grid[cy][x] = T_BRIDGE if grid[cy][x] == T_WATER else T_ROAD
	# South Highway from Town (x=16..19) -> Southern Meadow
	for y in range(25, 66):
		for dx in range(4):
			grid[y][16 + dx] = T_ROAD
	# Southern East-West Highway (y=58..61) -> Lower Bridge -> Ancient Ruins -> Boss Sanctuary!
	for x in range(16, 106):
		for dy in range(4):
			var cy := 58 + dy
			grid[cy][x] = T_BRIDGE if grid[cy][x] == T_WATER else T_ROAD
	# Central Forest North-South Road (x=58..61)
	for y in range(16, 61):
		for dx in range(4):
			grid[y][58 + dx] = T_ROAD
	# Far-East Sanctuary Road (x=98..101)
	for y in range(16, 62):
		for dx in range(4):
			grid[y][98 + dx] = T_ROAD

	# 5. Distinct Biome Floors (Deep Mana Forest & Ancient Stone Sanctuary)
	for y in range(3, 44):
		for x in range(44, MAP_W - 3):
			if grid[y][x] == T_GRASS:
				grid[y][x] = T_DARK_GRASS
	for y in range(44, MAP_H - 3):
		for x in range(68, MAP_W - 3):
			if grid[y][x] == T_GRASS or grid[y][x] == T_DARK_GRASS:
				grid[y][x] = T_RUIN_STONE

	_bake_ground_texture()

	# Water & Cliff solid colliders
	for y in range(MAP_H):
		for x in range(MAP_W):
			var t: int = grid[y][x]
			if t == T_WATER or t == T_CLIFF:
				solid_rects.append(Rect2(x * TILE, y * TILE, TILE, TILE))

	# 6. Spawn REAL 16-bit Pixel Art Y-Sort Buildings, Golden Statues, Giant Trees & Rune Pillars!
	_spawn_prop(entities_layer, tex_house, Vector2(11.5 * TILE, 12.0 * TILE), Vector2(140, 86), "🛏️ 여관 & 씨앗화분", Color(0.55, 1.0, 0.72))
	_spawn_prop(entities_layer, tex_house, Vector2(24.5 * TILE, 12.0 * TILE), Vector2(140, 86), "🏪 도구 상점", Color(0.65, 0.90, 1.0))
	_spawn_prop(entities_layer, tex_house, Vector2(11.5 * TILE, 22.0 * TILE), Vector2(140, 86), "🏡 마을 민가", Color(0.92, 0.92, 0.85))
	_spawn_prop(entities_layer, tex_house, Vector2(24.5 * TILE, 22.0 * TILE), Vector2(140, 86), "⚔️ 기사단 숙소", Color(0.95, 0.88, 0.65))

	# Golden Mana Goddess Statues (Town Center + Forest Crossroads + Ruins)
	_spawn_prop(entities_layer, tex_statue, Vector2(18.0 * TILE, 16.5 * TILE), Vector2(54, 34), "", Color.WHITE)
	_spawn_prop(entities_layer, tex_statue, Vector2(60.0 * TILE, 39.0 * TILE), Vector2(54, 34), "", Color.WHITE)

	# Lush Giant Mana Forest Trees & Ancient Ruin Pillars across the 2x continent!
	var rng := RandomNumberGenerator.new()
	rng.seed = 19950930
	for y in range(5, MAP_H - 5, 3):
		for x in range(5, MAP_W - 5, 3):
			var t: int = grid[y][x]
			if x < 33 and y < 29:
				continue
			if _near_road_or_water(x, y):
				continue
			var pos := Vector2(x * TILE + rng.randf_range(-16, 16), y * TILE + rng.randf_range(-14, 14))
			if t == T_GRASS or t == T_DARK_GRASS:
				if rng.randf() < (0.48 if t == T_DARK_GRASS else 0.28):
					_spawn_prop(entities_layer, tex_tree, pos, Vector2(46, 30), "", Color.WHITE)
			elif t == T_RUIN_STONE:
				if rng.randf() < 0.20:
					_spawn_prop(entities_layer, tex_pillar, pos, Vector2(40, 28), "", Color.WHITE)

	queue_redraw()
	return {
		"world_size": Vector2(MAP_W * TILE, MAP_H * TILE),
		"town_spawn": Vector2(18.0 * TILE, 19.8 * TILE),
		"statue_pos": Vector2(18.0 * TILE, 17.5 * TILE),
		"field_statue_pos": Vector2(60.0 * TILE, 40.2 * TILE),
		"inn_pos": Vector2(11.5 * TILE, 13.8 * TILE),
		"shop_pos": Vector2(24.5 * TILE, 13.8 * TILE),
		"cave_door_pos": Vector2(107.0 * TILE, 16.5 * TILE),
		"boss_door_pos": Vector2(107.0 * TILE, 59.5 * TILE),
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

func _spawn_prop(parent: Node2D, tex: Texture2D, pos: Vector2, col_size: Vector2, label_txt: String, label_col: Color) -> void:
	solid_rects.append(Rect2(pos.x - col_size.x * 0.5, pos.y - col_size.y * 0.85, col_size.x, col_size.y))
	var node := Node2D.new()
	node.position = pos
	# Soft shadow under base
	var sh := ColorRect.new()
	sh.size = Vector2(col_size.x * 1.15, col_size.y * 0.55)
	sh.position = Vector2(-sh.size.x * 0.5, -sh.size.y * 0.35)
	sh.color = Color(0, 0, 0, 0.28)
	node.add_child(sh)
	if tex:
		var spr := Sprite2D.new()
		spr.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		spr.texture = tex
		var th := float(tex.get_height())
		spr.offset = Vector2(0, -th * 0.5 + 14.0)
		node.add_child(spr)
	if label_txt != "":
		var lbl := Label.new()
		lbl.text = label_txt
		lbl.position = Vector2(-58, -195)
		lbl.add_theme_color_override("font_color", label_col)
		node.add_child(lbl)
	parent.add_child(node)

func _bake_ground_texture() -> void:
	# 16px/tile baked image (1920x1280) scaled x3 -> 5760x3840 crisp SNES pixels!
	var s := 16
	var img := Image.create(MAP_W * s, MAP_H * s, false, Image.FORMAT_RGBA8)
	var rng := RandomNumberGenerator.new()
	rng.seed = 1995

	for ty in range(MAP_H):
		for tx in range(MAP_W):
			var t: int = grid[ty][tx]
			var bx := tx * s
			var by := ty * s
			var base_col := Color(0.28, 0.66, 0.27)
			match t:
				T_GRASS: base_col = Color(0.29, 0.68, 0.28)
				T_DARK_GRASS: base_col = Color(0.19, 0.50, 0.24)
				T_ROAD: base_col = Color(0.80, 0.66, 0.40)
				T_COBBLE: base_col = Color(0.74, 0.69, 0.58)
				T_WATER: base_col = Color(0.14, 0.52, 0.84)
				T_BRIDGE: base_col = Color(0.56, 0.35, 0.18)
				T_RUIN_STONE: base_col = Color(0.60, 0.60, 0.64)
				T_CLIFF: base_col = Color(0.24, 0.21, 0.19)
			img.fill_rect(Rect2i(bx, by, s, s), base_col)

			if t == T_GRASS or t == T_DARK_GRASS:
				for _i in range(5):
					var px := bx + rng.randi_range(1, s - 3)
					var py := by + rng.randi_range(1, s - 3)
					img.fill_rect(Rect2i(px, py, 2, 2), base_col.lightened(0.18) if rng.randf() < 0.5 else base_col.darkened(0.16))
				if rng.randf() < 0.20:
					var fc := Color(1.0, 0.94, 0.35) if rng.randf() < 0.55 else Color(0.98, 0.55, 0.68)
					img.fill_rect(Rect2i(bx + rng.randi_range(3, s - 5), by + rng.randi_range(3, s - 5), 2, 2), fc)
			elif t == T_COBBLE or t == T_RUIN_STONE:
				var lc := base_col.darkened(0.22)
				img.fill_rect(Rect2i(bx, by, s, 1), lc)
				img.fill_rect(Rect2i(bx, by + 8, s, 1), lc)
				img.fill_rect(Rect2i(bx + 8, by, 1, 8), lc)
				img.fill_rect(Rect2i(bx + 4, by + 8, 1, 8), lc)
			elif t == T_ROAD:
				for _i in range(4):
					img.fill_rect(Rect2i(bx + rng.randi_range(1, s - 3), by + rng.randi_range(1, s - 3), 2, 2), base_col.darkened(0.14))
			elif t == T_WATER:
				img.fill_rect(Rect2i(bx + 2, by + 4, 6, 2), Color(0.58, 0.88, 1.0))
				img.fill_rect(Rect2i(bx + 7, by + 11, 7, 1), Color(0.45, 0.80, 0.98))
			elif t == T_BRIDGE:
				for py in range(0, s, 4):
					img.fill_rect(Rect2i(bx, by + py, s, 1), Color(0.32, 0.18, 0.08))
				img.fill_rect(Rect2i(bx, by, s, 2), Color(0.42, 0.24, 0.12))
				img.fill_rect(Rect2i(bx, by + s - 2, s, 2), Color(0.42, 0.24, 0.12))
			elif t == T_CLIFF:
				img.fill_rect(Rect2i(bx + 1, by + 1, s - 2, 7), Color(0.38, 0.34, 0.30))
				img.fill_rect(Rect2i(bx, by + s - 2, s, 2), Color(0.12, 0.10, 0.10))

	ground_tex = ImageTexture.create_from_image(img)

func resolve_collision(pos: Vector2, radius: float = 14.0) -> Vector2:
	var p := Vector2(
		clampf(pos.x, TILE * 3.2, (MAP_W - 3.2) * TILE),
		clampf(pos.y, TILE * 3.2, (MAP_H - 3.2) * TILE)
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
