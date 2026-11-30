extends Node2D
class_name HadesArena

## Medieval Dungeon Props & Traps Layer (keeps medieval dungeon_bg.png!)
## - Destructible wooden barrels/urns
## - Pulsing floor spike traps

var time_acc: float = 0.0
var urns: Array[Dictionary] = []
var traps: Array[Dictionary] = []

func setup_chamber(floor_num: int) -> void:
	urns.clear()
	for pos in [Vector2(290, 230), Vector2(990, 230), Vector2(290, 500), Vector2(990, 500)]:
		urns.append({"pos": pos, "alive": true})

	traps.clear()
	if floor_num >= 2:
		for pos in [Vector2(480, 370), Vector2(800, 370)]:
			traps.append({"pos": pos, "timer": randf() * 2.0, "active": false})

func clamp_inside_diamond(pos: Vector2) -> Vector2:
	return Vector2(clampf(pos.x, 120.0, 1160.0), clampf(pos.y, 145.0, 600.0))

func hit_urns(hit_pos: Vector2, radius: float) -> Array[Vector2]:
	var broken: Array[Vector2] = []
	for u in urns:
		if u["alive"] and hit_pos.distance_to(u["pos"]) <= radius:
			u["alive"] = false
			broken.append(u["pos"])
	return broken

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
	# Medieval iron spike traps
	for tr in traps:
		var p: Vector2 = tr["pos"]
		var cycle := fmod(float(tr["timer"]), 3.4)
		var warn := cycle >= 1.5 and cycle < 2.2
		var col := Color(0.95, 0.2, 0.25, 0.85) if tr["active"] else (Color(0.95, 0.7, 0.2, 0.55) if warn else Color(0.22, 0.24, 0.28, 0.75))
		draw_rect(Rect2(p - Vector2(24, 24), Vector2(48, 48)), col)
		draw_rect(Rect2(p - Vector2(24, 24), Vector2(48, 48)), Color(0.65, 0.68, 0.75, 0.55), false, 2.0)

	# Medieval wooden barrels / crates
	for u in urns:
		if not u["alive"]:
			continue
		var p: Vector2 = u["pos"]
		draw_circle(p + Vector2(0, 8), 15.0, Color(0, 0, 0, 0.45))
		draw_rect(Rect2(p - Vector2(13, 15), Vector2(26, 28)), Color(0.48, 0.28, 0.14))
		draw_rect(Rect2(p - Vector2(13, 6), Vector2(26, 4)), Color(0.32, 0.35, 0.40))
		draw_rect(Rect2(p - Vector2(13, 15), Vector2(26, 28)), Color(0.20, 0.12, 0.06), false, 2.0)
