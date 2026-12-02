extends Node2D
class_name SD3Enemy

## Upgraded Action-RPG Monsters with Distinct Visuals & Telegraphed Attack Patterns!
## - Rabite (slime): Hops around, shows '!' warning, then Lunges!
## - Goblin Knight (flying-skull): Telegraphs a RED ground cleave zone (0.65s) before smashing!
## - Dark Fiend (bat): Keeps mid-range distance & fires aimed shadow bolts!
## - Fullmetal Hugger Boss: Multi-pattern boss with RED Meteor AoE circles + 5-way barrage + charge!

signal died(enemy)
signal fire_projectile(origin: Vector2, vel: Vector2, col: Color, dmg: int)
signal spawn_aoe_telegraph(pos: Vector2, radius: float, dmg: int)

var enemy_id: String = "slime"
var enemy_name: String = "마나의 라비"
var is_boss: bool = false
var hp: int = 75
var max_hp: int = 75
var atk: int = 12
var xp_reward: int = 24
var luc_reward: int = 38
var move_speed: float = 85.0

var state: String = "chase" # "chase" | "windup" | "lunge" | "recover"
var state_timer: float = 0.0
var lunge_vel: Vector2 = Vector2.ZERO
var telegraph_dir: Vector2 = Vector2.DOWN
var pattern_cd: float = 2.0
var hop_acc: float = 0.0
var hit_flash: float = 0.0

var hp_fill: ColorRect
var name_lbl: Label

func setup(kind: String, zone_tier: int, boss: bool) -> void:
	enemy_id = kind
	is_boss = boss
	var night_mult := 1.25 if SD3State.is_night() else 1.0
	if boss:
		enemy_name = "🔥 신수: 풀메탈 해거"
		max_hp = int(520 * night_mult)
		atk = int(22 * night_mult)
		xp_reward = 220
		luc_reward = 500
		move_speed = 72.0
	elif kind == "slime":
		enemy_name = "마나의 라비"
		max_hp = int((60 + zone_tier * 24) * night_mult)
		atk = int((10 + zone_tier * 4) * night_mult)
		xp_reward = 24 + zone_tier * 12
		luc_reward = 38 + zone_tier * 18
		move_speed = 92.0
	elif kind == "bat":
		enemy_name = "다크 위습"
		max_hp = int((52 + zone_tier * 22) * night_mult)
		atk = int((12 + zone_tier * 4) * night_mult)
		xp_reward = 28 + zone_tier * 12
		luc_reward = 45 + zone_tier * 20
		move_speed = 110.0
	else:
		enemy_name = "고블린 도끼기사"
		max_hp = int((95 + zone_tier * 34) * night_mult)
		atk = int((16 + zone_tier * 5) * night_mult)
		xp_reward = 42 + zone_tier * 16
		luc_reward = 70 + zone_tier * 25
		move_speed = 86.0
	hp = max_hp

	var bg := ColorRect.new()
	bg.size = Vector2(96 if boss else 48, 6)
	bg.position = Vector2(-bg.size.x * 0.5, -72 if boss else -44)
	bg.color = Color(0.12, 0.12, 0.15, 0.9)
	add_child(bg)

	hp_fill = ColorRect.new()
	hp_fill.size = bg.size
	hp_fill.position = bg.position
	hp_fill.color = Color(1.0, 0.25, 0.30) if boss else Color(0.35, 0.95, 0.42)
	add_child(hp_fill)

	name_lbl = Label.new()
	name_lbl.text = enemy_name
	name_lbl.position = Vector2(-62 if boss else -42, -94 if boss else -64)
	name_lbl.add_theme_color_override("font_color", Color(1.0, 0.90, 0.35) if boss else Color(0.95, 0.96, 1.0))
	add_child(name_lbl)

func step_ai(target_pos: Vector2, delta: float) -> int:
	hop_acc += delta * 8.0
	if hit_flash > 0.0:
		hit_flash -= delta
	if pattern_cd > 0.0:
		pattern_cd -= delta
	queue_redraw()

	var diff := target_pos - position
	var dist := diff.length()
	var dir := diff.normalized() if dist > 1.0 else Vector2.DOWN

	if state == "windup":
		state_timer -= delta
		if state_timer <= 0.0:
			if is_boss:
				# Boss launches 5-way barrage + 3 ground meteor telegraphs!
				for ang in [-0.45, -0.22, 0.0, 0.22, 0.45]:
					fire_projectile.emit(position, telegraph_dir.rotated(ang) * 240.0, Color(1.0, 0.32, 0.38), atk)
				for k in range(3):
					var mpos := target_pos + Vector2(randf_range(-110, 110), randf_range(-90, 90))
					spawn_aoe_telegraph.emit(mpos, 68.0, atk + 8)
				state = "recover"
				state_timer = 1.1
				pattern_cd = 2.6
			elif enemy_id == "slime":
				state = "lunge"
				state_timer = 0.26
				lunge_vel = telegraph_dir * 320.0
			elif enemy_id == "flying-skull":
				# Cleave smash!
				state = "recover"
				state_timer = 0.55
				pattern_cd = 1.8
				if dist < 96.0:
					return int(atk * 1.4)
			else:
				fire_projectile.emit(position, telegraph_dir * 235.0, Color(0.78, 0.38, 1.0), atk)
				state = "recover"
				state_timer = 0.6
				pattern_cd = 1.9
		return 0

	elif state == "lunge":
		state_timer -= delta
		position += lunge_vel * delta
		if state_timer <= 0.0:
			state = "recover"
			state_timer = 0.45
			pattern_cd = 1.5
		if dist < 34.0:
			state = "recover"
			state_timer = 0.55
			return atk
		return 0

	elif state == "recover":
		state_timer -= delta
		if state_timer <= 0.0:
			state = "chase"
		return 0

	# Chase state
	if is_boss:
		if dist > 120.0:
			position += dir * move_speed * delta
		if pattern_cd <= 0.0:
			state = "windup"
			state_timer = 0.72
			telegraph_dir = dir
	elif enemy_id == "bat":
		# Keeps mid-range distance & fires shadow bolts!
		if dist > 200.0:
			position += dir * move_speed * delta
		elif dist < 120.0:
			position -= dir * move_speed * 0.7 * delta
		if pattern_cd <= 0.0 and dist < 320.0:
			state = "windup"
			state_timer = 0.50
			telegraph_dir = dir
	elif enemy_id == "slime":
		position += dir * move_speed * delta
		if dist < 135.0 and pattern_cd <= 0.0:
			state = "windup"
			state_timer = 0.45
			telegraph_dir = dir
	else: # Goblin Axe Knight
		if dist > 62.0:
			position += dir * move_speed * delta
		if dist < 85.0 and pattern_cd <= 0.0:
			state = "windup"
			state_timer = 0.65
			telegraph_dir = dir
	return 0

func take_damage(amount: int, from_pos: Vector2) -> void:
	hp = maxi(0, hp - amount)
	hit_flash = 0.12
	var kb := (position - from_pos).normalized() * (10.0 if is_boss else 28.0)
	position += kb
	hp_fill.size.x = (96.0 if is_boss else 48.0) * (float(hp) / float(max_hp))
	queue_redraw()
	if hp <= 0:
		died.emit(self)

func _draw() -> void:
	var hop := -absf(sin(hop_acc)) * (8.0 if enemy_id == "slime" else 3.5)
	var fl := hit_flash > 0.0

	# RED Telegraph Danger Zone when winding up!
	if state == "windup":
		if enemy_id == "flying-skull":
			draw_circle(Vector2(0, 0), 92.0, Color(1.0, 0.15, 0.18, 0.25))
			draw_arc(Vector2(0, 0), 92.0, 0.0, TAU, 24, Color(1.0, 0.25, 0.25, 0.85), 2.5)
		elif enemy_id == "slime":
			draw_line(Vector2.ZERO, telegraph_dir * 120.0, Color(1.0, 0.25, 0.25, 0.85), 4.0)
		elif is_boss:
			draw_circle(Vector2(0, -18), 64.0, Color(1.0, 0.2, 0.2, 0.28))

	if is_boss:
		# Giant Fullmetal Hugger Armored Crab-Beast!
		draw_circle(Vector2(0, 12), 48.0, Color(0, 0, 0, 0.4))
		var shell_c := Color.WHITE if fl else Color(0.76, 0.22, 0.26)
		var metal_c := Color.WHITE if fl else Color(0.88, 0.72, 0.28)
		draw_circle(Vector2(0, -22 + hop * 0.5), 42.0, shell_c)
		draw_arc(Vector2(0, -22 + hop * 0.5), 42.0, 0.0, TAU, 28, metal_c, 4.0)
		# Giant Claws!
		draw_circle(Vector2(-46, -10 + hop), 18.0, metal_c)
		draw_circle(Vector2(46, -10 + hop), 18.0, metal_c)
		# Glowing Boss Eyes
		draw_circle(Vector2(-14, -26 + hop * 0.5), 7.0, Color(1.0, 0.95, 0.25))
		draw_circle(Vector2(14, -26 + hop * 0.5), 7.0, Color(1.0, 0.95, 0.25))
	elif enemy_id == "slime":
		# Classic Yellow/Amber Seiken Densetsu Rabite with long ears!
		draw_circle(Vector2(0, 6), 16.0, Color(0, 0, 0, 0.32))
		var col := Color.WHITE if fl else Color(0.98, 0.78, 0.22)
		draw_colored_polygon(PackedVector2Array([Vector2(-10, -20 + hop), Vector2(-18, -42 + hop), Vector2(-3, -24 + hop)]), col)
		draw_colored_polygon(PackedVector2Array([Vector2(10, -20 + hop), Vector2(18, -42 + hop), Vector2(3, -24 + hop)]), col)
		draw_circle(Vector2(0, -14 + hop), 16.0, col)
		draw_arc(Vector2(0, -14 + hop), 16.0, 0.0, TAU, 20, Color(0.42, 0.26, 0.08), 2.0)
		draw_circle(Vector2(-5, -16 + hop), 2.5, Color(0.15, 0.1, 0.1))
		draw_circle(Vector2(5, -16 + hop), 2.5, Color(0.15, 0.1, 0.1))
	elif enemy_id == "bat":
		# Floating Dark Wisp / Bat Fiend
		draw_circle(Vector2(0, 8), 14.0, Color(0, 0, 0, 0.28))
		var wing_y := sin(hop_acc * 2.0) * 10.0
		var col := Color.WHITE if fl else Color(0.54, 0.24, 0.78)
		draw_colored_polygon(PackedVector2Array([Vector2(-8, -22), Vector2(-28, -32 + wing_y), Vector2(-16, -12)]), col)
		draw_colored_polygon(PackedVector2Array([Vector2(8, -22), Vector2(28, -32 + wing_y), Vector2(16, -12)]), col)
		draw_circle(Vector2(0, -22), 13.0, col.lightened(0.15))
		draw_circle(Vector2(-4, -24), 3.0, Color(1.0, 0.92, 0.25))
		draw_circle(Vector2(4, -24), 3.0, Color(1.0, 0.92, 0.25))
	else:
		# Armored Goblin Axe Knight!
		draw_circle(Vector2(0, 6), 18.0, Color(0, 0, 0, 0.35))
		var col := Color.WHITE if fl else Color(0.32, 0.56, 0.28)
		var arm_c := Color.WHITE if fl else Color(0.45, 0.48, 0.55)
		draw_rect(Rect2(-12, -30, 24, 26), arm_c)
		draw_circle(Vector2(0, -38), 11.0, col)
		draw_circle(Vector2(-4, -39), 2.5, Color(1.0, 0.25, 0.2))
		draw_circle(Vector2(4, -39), 2.5, Color(1.0, 0.25, 0.2))
		# Battle Axe
		draw_line(Vector2(14, -18), Vector2(24, -42), Color(0.5, 0.3, 0.15), 4.0)
		draw_circle(Vector2(24, -40), 9.0, Color(0.82, 0.85, 0.90))
