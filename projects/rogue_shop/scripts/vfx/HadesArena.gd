extends Node2D
class_name HadesArena

## Clean-Room SNES Fusion Dungeon Map & Design Layer
## Combines:
## - Seiken Densetsu 2 & 3: Mana Forest Ruins / Healing Mana Shrine / Ancient Stone Pillars
## - Shiren the Wanderer: Mystery Unidentified Pots / Labyrinth Pillars / Floor Spike Traps
## - Hades: Compact 6-chamber arena with clear sightlines & combat flow

var time_acc: float = 0.0
var biome_id: int = 0 # 0: Mana Ruins, 1: Shiren Labyrinth, 2: Demon Citadel
var urns: Array[Dictionary] = []
var traps: Array[Dictionary] = []
var pillars: Array[Rect2] = []
var mana_shrine: Dictionary = {} # {"pos": Vector2, "used": bool}

func setup_chamber(floor_num: int) -> void:
	biome_id = 0 if floor_num <= 2 else (1 if floor_num <= 4 else 2)
	urns.clear()
	traps.clear()
	pillars.clear()
	mana_shrine = {}

	# Biome-specific SNES-inspired map architecture!
	if biome_id == 0:
		# Seiken Densetsu 2/3 Mana Forest Ruins: 2 mossy pillars + 1 Mana Healing Shrine + 4 pots
		pillars.append(Rect2(340, 250, 56, 56))
		pillars.append(Rect2(884, 250, 56, 56))
		mana_shrine = {"pos": Vector2(640, 365), "used": false}
		var pot_positions := [Vector2(250, 225), Vector2(1030, 225), Vector2(250, 510), Vector2(1030, 510)]
		for i in range(pot_positions.size()):
			urns.append({"pos": pot_positions[i], "alive": true, "mystery": (i == 0)})
	elif biome_id == 1:
		# Shiren the Wanderer Labyrinth: 4 symmetric stone pillars + 3 floor traps + 2 mystery pots!
		pillars.append(Rect2(350, 240, 54, 54))
		pillars.append(Rect2(876, 240, 54, 54))
		pillars.append(Rect2(350, 445, 54, 54))
		pillars.append(Rect2(876, 445, 54, 54))
		for pos in [Vector2(500, 360), Vector2(640, 300), Vector2(780, 360)]:
			traps.append({"pos": pos, "timer": randf() * 2.0, "active": false})
		var pot_positions := [Vector2(220, 355), Vector2(1060, 355), Vector2(260, 520), Vector2(1020, 520)]
		for i in range(pot_positions.size()):
			urns.append({"pos": pot_positions[i], "alive": true, "mystery": (i < 2)})
	else:
		# Demon Citadel (Seiken 3 + Hades Boss Hall): Royal carpet + 2 rune crystal pillars + 4 traps
		pillars.append(Rect2(310, 325, 52, 52))
		pillars.append(Rect2(918, 325, 52, 52))
		for pos in [Vector2(455, 290), Vector2(825, 290), Vector2(455, 455), Vector2(825, 455)]:
			traps.append({"pos": pos, "timer": randf() * 2.2, "active": false})
		for i in range(2):
			urns.append({"pos": Vector2(215 if i == 0 else 1065, 240), "alive": true, "mystery": true})

func clamp_inside_diamond(pos: Vector2) -> Vector2:
	var p := Vector2(clampf(pos.x, 120.0, 1160.0), clampf(pos.y, 145.0, 600.0))
	# Push player smoothly out of solid SNES stone pillars
	for rect in pillars:
		var expanded := rect.grow(16.0)
		if expanded.has_point(p):
			var center := expanded.get_center()
			var diff := p - center
			var half_w := expanded.size.x * 0.5
			var half_h := expanded.size.y * 0.5
			var pen_x := half_w - absf(diff.x)
			var pen_y := half_h - absf(diff.y)
			if pen_x < pen_y:
				p.x = center.x + (half_w if diff.x >= 0.0 else -half_w)
			else:
				p.y = center.y + (half_h if diff.y >= 0.0 else -half_h)
	return p

func hit_urns(hit_pos: Vector2, radius: float) -> Array[Dictionary]:
	var broken: Array[Dictionary] = []
	for u in urns:
		if u["alive"] and hit_pos.distance_to(u["pos"]) <= radius:
			u["alive"] = false
			broken.append(u)
	return broken

func check_mana_shrine(player_pos: Vector2) -> bool:
	if mana_shrine.is_empty() or mana_shrine["used"]:
		return false
	if player_pos.distance_to(mana_shrine["pos"]) < 42.0:
		mana_shrine["used"] = true
		return true
	return false

func step_traps(delta: float, player_pos: Vector2) -> bool:
	var hit_player := false
	for tr in traps:
		tr["timer"] += delta
		var cycle := fmod(float(tr["timer"]), 3.4)
		var was_active: bool = tr["active"]
		tr["active"] = cycle >= 2.2 and cycle <= 2.9
		if tr["active"] and not was_active:
			if player_pos.distance_to(tr["pos"]) < 36.0:
				hit_player = true
	return hit_player

func _process(delta: float) -> void:
	time_acc += delta
	queue_redraw()

func _draw() -> void:
	# Biome atmospheric floor overlay (Seiken Mana Moss / Shiren Grid / Citadel Carpet)
	if biome_id == 0:
		# Subtle lush Mana Forest floor rune ring & moss border
		draw_arc(Vector2(640, 365), 165.0, 0.0, TAU, 48, Color(0.28, 0.85, 0.52, 0.16), 3.0)
		draw_rect(Rect2(130, 150, 1020, 440), Color(0.18, 0.58, 0.34, 0.18), false, 3.0)
	elif biome_id == 1:
		# Shiren the Wanderer roguelike tactical floor grid!
		var grid_col := Color(0.85, 0.76, 0.55, 0.08)
		for gx in range(160, 1140, 64):
			draw_line(Vector2(gx, 150), Vector2(gx, 595), grid_col, 1.0)
		for gy in range(160, 600, 64):
			draw_line(Vector2(130, gy), Vector2(1150, gy), grid_col, 1.0)
	else:
		# Demon Citadel crimson royal runner carpet!
		draw_rect(Rect2(575, 150, 130, 450), Color(0.55, 0.08, 0.14, 0.42))
		draw_rect(Rect2(583, 150, 114, 450), Color(0.95, 0.78, 0.25, 0.35), false, 2.0)

	# Mana Healing Shrine (Seiken Densetsu 2/3)
	if not mana_shrine.is_empty():
		var sp: Vector2 = mana_shrine["pos"]
		var pulse := 0.5 + 0.5 * sin(time_acc * 3.5)
		var col := Color(0.32, 0.36, 0.42, 0.5) if mana_shrine["used"] else Color(0.25, 0.95, 0.72, 0.55 + 0.25 * pulse)
		draw_circle(sp, 28.0, Color(0.12, 0.22, 0.20, 0.65))
		draw_circle(sp, 18.0, col)
		draw_arc(sp, 29.0, 0.0, TAU, 32, Color(0.85, 1.0, 0.9, 0.65), 2.0)

	# Medieval iron spike traps (Shiren style)
	for tr in traps:
		var p: Vector2 = tr["pos"]
		var cycle := fmod(float(tr["timer"]), 3.4)
		var warn := cycle >= 1.5 and cycle < 2.2
		var col := Color(0.95, 0.2, 0.25, 0.85) if tr["active"] else (Color(0.95, 0.7, 0.2, 0.55) if warn else Color(0.22, 0.24, 0.28, 0.75))
		draw_rect(Rect2(p - Vector2(24, 24), Vector2(48, 48)), col)
		draw_rect(Rect2(p - Vector2(24, 24), Vector2(48, 48)), Color(0.65, 0.68, 0.75, 0.55), false, 2.0)
		# Inner spike dots
		for sx in [-12.0, 12.0]:
			for sy in [-12.0, 12.0]:
				draw_circle(p + Vector2(sx, sy), 3.5, Color(0.95, 0.95, 0.98, 0.8) if tr["active"] else Color(0.1, 0.1, 0.12, 0.8))

	# Solid SNES Dungeon Stone Pillars (with 3D top face & shadow)
	for rect in pillars:
		draw_rect(Rect2(rect.position + Vector2(6, 10), rect.size), Color(0, 0, 0, 0.42))
		var body_col := Color(0.32, 0.36, 0.34) if biome_id == 0 else (Color(0.36, 0.33, 0.28) if biome_id == 1 else Color(0.28, 0.18, 0.24))
		var top_col := Color(0.42, 0.52, 0.44) if biome_id == 0 else (Color(0.52, 0.48, 0.40) if biome_id == 1 else Color(0.46, 0.26, 0.34))
		draw_rect(rect, body_col)
		draw_rect(Rect2(rect.position, Vector2(rect.size.x, rect.size.y * 0.45)), top_col)
		draw_rect(rect, Color(0.14, 0.14, 0.16), false, 2.5)
		if biome_id == 2:
			draw_circle(rect.get_center(), 8.0, Color(0.95, 0.35, 0.55, 0.75))

	# Destructible Barrels & Shiren Mystery Pots!
	for u in urns:
		if not u["alive"]:
			continue
		var p: Vector2 = u["pos"]
		draw_circle(p + Vector2(0, 9), 16.0, Color(0, 0, 0, 0.45))
		if u.get("mystery", false):
			# Shiren glowing golden-purple mystery pot!
			var glow := 0.65 + 0.35 * sin(time_acc * 4.5)
			draw_circle(p, 16.0, Color(0.98, 0.82, 0.25, 0.25 * glow))
			draw_circle(p, 13.0, Color(0.52, 0.24, 0.72))
			draw_rect(Rect2(p - Vector2(8, 15), Vector2(16, 6)), Color(0.95, 0.82, 0.32))
			draw_arc(p, 13.0, 0.0, TAU, 20, Color(1.0, 0.9, 0.45), 2.0)
		else:
			draw_rect(Rect2(p - Vector2(13, 15), Vector2(26, 28)), Color(0.48, 0.28, 0.14))
			draw_rect(Rect2(p - Vector2(13, 6), Vector2(26, 4)), Color(0.32, 0.35, 0.40))
			draw_rect(Rect2(p - Vector2(13, 15), Vector2(26, 28)), Color(0.20, 0.12, 0.06), false, 2.0)
