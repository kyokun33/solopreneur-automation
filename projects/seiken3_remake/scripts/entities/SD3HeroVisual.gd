extends Node2D
class_name SD3HeroVisual

## 6 Completely Distinct Animated JRPG Hero Rigs (No cloned sprites!)
## Each hero has unique hair, outfit, cape/hat, weapon, walking legs, facing dir,
## weapon swing arc trail, and Kevin's Night Werewolf Beast transformation!

var hero_id: String = "duran"
var facing: Vector2 = Vector2.DOWN
var walk_phase: float = 0.0
var is_moving: bool = false
var swing_timer: float = 0.0
var swing_dir: Vector2 = Vector2.RIGHT
var hit_flash: float = 0.0

func setup(hid: String) -> void:
	hero_id = hid
	queue_redraw()

func update_move(dir: Vector2, delta: float) -> void:
	if hit_flash > 0.0:
		hit_flash -= delta
	if swing_timer > 0.0:
		swing_timer = maxf(0.0, swing_timer - delta)
	if dir.length_squared() > 0.01:
		is_moving = true
		facing = dir.normalized()
		walk_phase += delta * 13.0
	else:
		is_moving = false
		walk_phase = 0.0
	queue_redraw()

func play_attack(aim_dir: Vector2) -> void:
	swing_dir = aim_dir.normalized()
	facing = swing_dir
	swing_timer = 0.24
	queue_redraw()

func flash_hit() -> void:
	hit_flash = 0.14
	queue_redraw()

func _draw() -> void:
	var beast_mode := (hero_id == "kevin" and SD3State.is_night())
	var bob := -absf(sin(walk_phase)) * 4.5 if is_moving else 0.0
	var leg_l := sin(walk_phase) * 5.0 if is_moving else 0.0
	var leg_r := -leg_l
	var flip := -1.0 if facing.x < -0.15 else 1.0
	var sc := 1.18 if beast_mode else 1.0

	# Ground Shadow
	draw_circle(Vector2(0, 4), 17.0 * sc, Color(0, 0, 0, 0.36))

	# Night Beast Crimson Aura for Kevin!
	if beast_mode:
		draw_circle(Vector2(0, -22), 28.0, Color(0.95, 0.15, 0.25, 0.22))
		draw_arc(Vector2(0, -22), 28.0, 0.0, TAU, 24, Color(1.0, 0.35, 0.35, 0.65), 2.0)

	# Palette per hero
	var hair_col := Color(0.45, 0.24, 0.12)
	var body_col := Color(0.22, 0.42, 0.85)
	var accent_col := Color(0.85, 0.18, 0.22)
	var skin_col := Color(1.0, 0.84, 0.70)
	match hero_id:
		"duran":
			hair_col = Color(0.52, 0.28, 0.12)
			body_col = Color(0.76, 0.80, 0.86) # Silver armor
			accent_col = Color(0.86, 0.18, 0.22) # Red cape
		"angela":
			hair_col = Color(0.58, 0.24, 0.82) # Flowing violet hair
			body_col = Color(0.46, 0.16, 0.58) # Royal mage dress
			accent_col = Color(1.0, 0.84, 0.28) # Gold trim
		"kevin":
			hair_col = Color(0.88, 0.90, 0.96) if beast_mode else Color(0.22, 0.16, 0.14)
			body_col = Color(0.68, 0.72, 0.78) if beast_mode else Color(0.20, 0.62, 0.36)
			accent_col = Color(0.95, 0.22, 0.22) # Red headband
			if beast_mode:
				skin_col = Color(0.76, 0.78, 0.85)
		"charlotte":
			hair_col = Color(0.98, 0.86, 0.38) # Blonde
			body_col = Color(0.96, 0.88, 0.32) # Yellow cleric robe
			accent_col = Color(1.0, 0.45, 0.62) # Pink ribbon
		"hawkeye":
			hair_col = Color(0.68, 0.28, 0.22) # Auburn rogue
			body_col = Color(0.18, 0.36, 0.74) # Sapphire cloak
			accent_col = Color(0.25, 0.85, 0.92) # Cyan scarf
		"riesz":
			hair_col = Color(0.96, 0.80, 0.28) # Golden ponytail
			body_col = Color(0.18, 0.64, 0.42) # Emerald valkyrie armor
			accent_col = Color(1.0, 0.86, 0.30) # Gold plates

	if hit_flash > 0.0:
		body_col = Color.WHITE
		accent_col = Color.WHITE

	var o := Vector2(0, bob)

	# Flowing Cape / Hair behind body
	if hero_id == "duran" or hero_id == "hawkeye":
		var cape := PackedVector2Array([
			o + Vector2(-11 * flip, -30),
			o + Vector2(-18 * flip, -6 + leg_l * 0.4),
			o + Vector2(6 * flip, -8),
			o + Vector2(8 * flip, -30),
		])
		draw_colored_polygon(cape, accent_col.darkened(0.15))
	elif hero_id == "angela" or hero_id == "riesz":
		draw_rect(Rect2(o + Vector2(-11, -38), Vector2(22, 24)), hair_col.darkened(0.1))

	# Animated Boots / Legs
	draw_rect(Rect2(o + Vector2(-9, -11 + leg_l * 0.5), Vector2(7, 11)), Color(0.32, 0.20, 0.12))
	draw_rect(Rect2(o + Vector2(2, -11 + leg_r * 0.5), Vector2(7, 11)), Color(0.32, 0.20, 0.12))

	# Torso / Tunic / Dress
	var torso_w := 22.0 * sc
	draw_rect(Rect2(o + Vector2(-torso_w * 0.5, -31 * sc), Vector2(torso_w, 22 * sc)), body_col)
	draw_rect(Rect2(o + Vector2(-torso_w * 0.5, -31 * sc), Vector2(torso_w, 22 * sc)), Color(0.12, 0.10, 0.14), false, 2.0)
	# Belt / Scarf accent
	draw_rect(Rect2(o + Vector2(-torso_w * 0.5, -18 * sc), Vector2(torso_w, 4)), accent_col)

	# Head
	var head_y := -42.0 * sc
	draw_circle(o + Vector2(0, head_y), 12.5 * sc, skin_col)
	draw_arc(o + Vector2(0, head_y), 12.5 * sc, 0.0, TAU, 18, Color(0.14, 0.10, 0.10), 2.0)

	# Distinct Hair / Hood / Wolf Ears
	if hero_id == "charlotte":
		# Cute yellow hood!
		draw_arc(o + Vector2(0, head_y - 1), 13.5, PI, TAU, 16, body_col, 7.0)
		draw_circle(o + Vector2(-12, head_y - 4), 5.0, accent_col)
		draw_circle(o + Vector2(12, head_y - 4), 5.0, accent_col)
	elif beast_mode:
		# Wolf Ears!
		draw_colored_polygon(PackedVector2Array([o + Vector2(-12, head_y - 6), o + Vector2(-15, head_y - 24), o + Vector2(-2, head_y - 12)]), hair_col)
		draw_colored_polygon(PackedVector2Array([o + Vector2(12, head_y - 6), o + Vector2(15, head_y - 24), o + Vector2(2, head_y - 12)]), hair_col)
	else:
		# Spiky / Flowing JRPG Hair
		draw_circle(o + Vector2(0, head_y - 6), 11.5 * sc, hair_col)
		draw_colored_polygon(PackedVector2Array([o + Vector2(-13, head_y - 4), o + Vector2(-6, head_y - 20), o + Vector2(2, head_y - 10)]), hair_col)
		draw_colored_polygon(PackedVector2Array([o + Vector2(13, head_y - 4), o + Vector2(6, head_y - 20), o + Vector2(-2, head_y - 10)]), hair_col)
		if hero_id == "kevin":
			draw_rect(Rect2(o + Vector2(-12, head_y - 7), Vector2(24, 4)), accent_col) # Headband
		elif hero_id == "angela" or hero_id == "riesz":
			draw_rect(Rect2(o + Vector2(-8, head_y - 14), Vector2(16, 4)), Color(1.0, 0.88, 0.25)) # Tiara/Circlet

	# Eyes (facing direction)
	if facing.y >= -0.45:
		var eye_c := Color(1.0, 0.15, 0.15) if beast_mode else Color(0.10, 0.10, 0.16)
		var ex := facing.x * 3.5
		draw_circle(o + Vector2(-4.0 + ex, head_y + 1), 2.2, eye_c)
		draw_circle(o + Vector2(4.0 + ex, head_y + 1), 2.2, eye_c)

	# === UNIQUE WEAPON & SWING ARC TRAIL ===
	var swing_prog := 1.0 - (swing_timer / 0.24) if swing_timer > 0.0 else 0.0
	var base_ang := swing_dir.angle() if swing_timer > 0.0 else (0.2 if flip > 0 else PI - 0.2)
	var w_ang := base_ang + (lerpf(-1.25, 1.25, swing_prog) if swing_timer > 0.0 else 0.0)
	var hand := o + Vector2(12 * flip, -22 * sc)

	match hero_id:
		"duran":
			# Broadsword + Shield
			var tip := hand + Vector2(cos(w_ang), sin(w_ang)) * 32.0
			draw_line(hand, tip, Color(0.92, 0.95, 1.0), 5.0)
			draw_line(hand, hand + Vector2(cos(w_ang), sin(w_ang)) * 8.0, Color(1.0, 0.82, 0.22), 7.0)
			draw_rect(Rect2(o + Vector2(-17 * flip - 5, -26), Vector2(10, 14)), Color(0.25, 0.52, 0.92))
		"angela":
			# Crystal Mage Staff
			var tip := hand + Vector2(cos(w_ang), sin(w_ang)) * 30.0
			draw_line(hand, tip, Color(0.55, 0.34, 0.16), 4.0)
			draw_circle(tip, 6.5, Color(0.88, 0.45, 1.0))
			draw_circle(tip, 3.5, Color.WHITE)
		"kevin":
			# Glowing Martial Arts Fists!
			var punch := hand + Vector2(cos(w_ang), sin(w_ang)) * (22.0 if swing_timer > 0.0 else 6.0)
			draw_circle(punch, 7.5 * sc, Color(1.0, 0.42, 0.25) if beast_mode else Color(0.95, 0.78, 0.32))
		"charlotte":
			# Golden Flail / Morning Star
			var tip := hand + Vector2(cos(w_ang), sin(w_ang)) * 28.0
			draw_line(hand, tip, Color(0.65, 0.65, 0.72), 3.0)
			draw_circle(tip, 8.0, Color(1.0, 0.88, 0.28))
		"hawkeye":
			# Twin Cyan Daggers!
			var t1 := hand + Vector2(cos(w_ang), sin(w_ang)) * 22.0
			var t2 := (o + Vector2(-12 * flip, -22)) + Vector2(cos(w_ang + 0.4), sin(w_ang + 0.4)) * 20.0
			draw_line(hand, t1, Color(0.72, 0.96, 1.0), 4.0)
			draw_line(o + Vector2(-12 * flip, -22), t2, Color(0.72, 0.96, 1.0), 4.0)
		"riesz":
			# Extra-Long Golden Spear!
			var thrust := 14.0 if swing_timer > 0.0 else 0.0
			var tip := hand + Vector2(cos(w_ang), sin(w_ang)) * (42.0 + thrust)
			draw_line(hand - Vector2(cos(w_ang), sin(w_ang)) * 10.0, tip, Color(0.76, 0.56, 0.22), 4.0)
			draw_circle(tip, 5.0, Color(0.95, 0.98, 1.0))

	# Crisp Weapon Slash Arc Trail when attacking!
	if swing_timer > 0.0:
		var arc_col := Color(1.0, 0.92, 0.38, 0.75) if hero_id in ["duran", "riesz", "charlotte"] else Color(0.75, 0.55, 1.0, 0.75)
		if hero_id == "kevin":
			arc_col = Color(1.0, 0.35, 0.25, 0.8)
		draw_arc(o + Vector2(0, -20), 44.0, base_ang - 1.1, base_ang + 1.1, 14, arc_col, 6.0)
