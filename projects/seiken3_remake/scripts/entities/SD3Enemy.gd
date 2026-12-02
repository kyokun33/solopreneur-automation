extends Node2D
class_name SD3Enemy

## High-Detail 16-bit SNES Pixel Art Monsters + Action-RPG Telegraph Patterns!
## Uses mon_rabite.png, mon_bat.png, mon_goblin.png, and mon_boss.png!

const Loader := preload("res://scripts/core/AssetLoader.gd")

signal died(enemy)
signal fire_projectile(origin: Vector2, vel: Vector2, col: Color, dmg: int)
signal spawn_aoe_telegraph(pos: Vector2, radius: float, dmg: int)

var enemy_id: String = "slime"
var enemy_name: String = "마나의 라비"
var is_boss: bool = false
var hp: int = 75
var max_hp: int = 75
var atk: int = 12
var xp_reward: int = 26
var luc_reward: int = 40
var move_speed: float = 90.0

var state: String = "chase"
var state_timer: float = 0.0
var lunge_vel: Vector2 = Vector2.ZERO
var telegraph_dir: Vector2 = Vector2.DOWN
var pattern_cd: float = 2.0
var hop_acc: float = 0.0
var hit_flash: float = 0.0
var slow_timer: float = 0.0

var spr: Sprite2D
var hp_fill: ColorRect
var name_lbl: Label

func setup(kind: String, zone_tier: int, boss: bool) -> void:
	enemy_id = kind
	is_boss = boss
	var night_mult := 1.25 if SD3State.is_night() else 1.0
	var tex_path := "res://assets/sprites/mon_rabite.png"
	if boss:
		enemy_name = "🔥 신수: 풀메탈 해거"
		tex_path = "res://assets/sprites/mon_boss.png"
		max_hp = int(560 * night_mult)
		atk = int(22 * night_mult)
		xp_reward = 240
		luc_reward = 550
		move_speed = 74.0
	elif kind == "slime":
		enemy_name = "마나의 라비"
		tex_path = "res://assets/sprites/mon_rabite.png"
		max_hp = int((65 + zone_tier * 25) * night_mult)
		atk = int((10 + zone_tier * 4) * night_mult)
		xp_reward = 26 + zone_tier * 12
		luc_reward = 40 + zone_tier * 18
		move_speed = 92.0
	elif kind == "bat":
		enemy_name = "다크 배트"
		tex_path = "res://assets/sprites/mon_bat.png"
		max_hp = int((58 + zone_tier * 22) * night_mult)
		atk = int((12 + zone_tier * 4) * night_mult)
		xp_reward = 30 + zone_tier * 12
		luc_reward = 48 + zone_tier * 20
		move_speed = 110.0
	else:
		enemy_name = "고블린 도끼기사"
		tex_path = "res://assets/sprites/mon_goblin.png"
		max_hp = int((105 + zone_tier * 35) * night_mult)
		atk = int((16 + zone_tier * 5) * night_mult)
		xp_reward = 45 + zone_tier * 16
		luc_reward = 75 + zone_tier * 25
		move_speed = 86.0
	hp = max_hp

	# Ground Shadow
	var sh := ColorRect.new()
	sh.size = Vector2(110 if boss else 44, 22 if boss else 12)
	sh.position = Vector2(-sh.size.x * 0.5, -4)
	sh.color = Color(0, 0, 0, 0.36)
	add_child(sh)

	spr = Sprite2D.new()
	spr.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	spr.texture = Loader.load_tex(tex_path)
	if spr.texture:
		spr.offset = Vector2(0, -float(spr.texture.get_height()) * 0.46)
	add_child(spr)

	var bg := ColorRect.new()
	bg.size = Vector2(110 if boss else 52, 6)
	bg.position = Vector2(-bg.size.x * 0.5, -148 if boss else -76)
	bg.color = Color(0.12, 0.12, 0.15, 0.9)
	add_child(bg)

	hp_fill = ColorRect.new()
	hp_fill.size = bg.size
	hp_fill.position = bg.position
	hp_fill.color = Color(1.0, 0.25, 0.30) if boss else Color(0.35, 0.95, 0.42)
	add_child(hp_fill)

	name_lbl = Label.new()
	name_lbl.text = enemy_name
	name_lbl.position = Vector2(-66 if boss else -42, -172 if boss else -98)
	name_lbl.add_theme_color_override("font_color", Color(1.0, 0.90, 0.35) if boss else Color(0.95, 0.96, 1.0))
	add_child(name_lbl)

func apply_slow(dur: float) -> void:
	slow_timer = maxf(slow_timer, dur)

func step_ai(target_pos: Vector2, delta: float) -> int:
	hop_acc += delta * 8.5
	if slow_timer > 0.0:
		slow_timer -= delta
	if hit_flash > 0.0:
		hit_flash -= delta
	if pattern_cd > 0.0:
		pattern_cd -= delta

	var spd_mult := 0.42 if slow_timer > 0.0 else 1.0
	if spr:
		spr.position.y = -absf(sin(hop_acc)) * (8.0 if enemy_id == "slime" else 4.0)
		spr.flip_h = target_pos.x < position.x
		if hit_flash > 0.0:
			spr.modulate = Color(2.2, 2.2, 2.2)
		elif slow_timer > 0.0:
			spr.modulate = Color(0.55, 0.85, 1.0)
		else:
			spr.modulate = Color.WHITE
	queue_redraw()

	var diff := target_pos - position
	var dist := diff.length()
	var dir := diff.normalized() if dist > 1.0 else Vector2.DOWN

	if state == "windup":
		state_timer -= delta
		if state_timer <= 0.0:
			if is_boss:
				for ang in [-0.45, -0.22, 0.0, 0.22, 0.45]:
					fire_projectile.emit(position, telegraph_dir.rotated(ang) * 245.0, Color(1.0, 0.32, 0.38), atk)
				for _k in range(3):
					var mpos := target_pos + Vector2(randf_range(-115, 115), randf_range(-95, 95))
					spawn_aoe_telegraph.emit(mpos, 70.0, atk + 8)
				state = "recover"
				state_timer = 1.1
				pattern_cd = 2.6
			elif enemy_id == "slime":
				state = "lunge"
				state_timer = 0.26
				lunge_vel = telegraph_dir * 320.0
			elif enemy_id == "flying-skull":
				state = "recover"
				state_timer = 0.55
				pattern_cd = 1.8
				if dist < 100.0:
					return int(atk * 1.4)
			else:
				fire_projectile.emit(position, telegraph_dir * 235.0, Color(0.78, 0.38, 1.0), atk)
				state = "recover"
				state_timer = 0.6
				pattern_cd = 1.9
		return 0

	elif state == "lunge":
		state_timer -= delta
		position += lunge_vel * spd_mult * delta
		if state_timer <= 0.0:
			state = "recover"
			state_timer = 0.45
			pattern_cd = 1.5
		if dist < 38.0:
			state = "recover"
			state_timer = 0.55
			return atk
		return 0

	elif state == "recover":
		state_timer -= delta
		if state_timer <= 0.0:
			state = "chase"
		return 0

	if is_boss:
		if dist > 130.0:
			position += dir * move_speed * spd_mult * delta
		if pattern_cd <= 0.0:
			state = "windup"
			state_timer = 0.72
			telegraph_dir = dir
	elif enemy_id == "bat":
		if dist > 205.0:
			position += dir * move_speed * spd_mult * delta
		elif dist < 120.0:
			position -= dir * move_speed * 0.7 * spd_mult * delta
		if pattern_cd <= 0.0 and dist < 330.0:
			state = "windup"
			state_timer = 0.50
			telegraph_dir = dir
	elif enemy_id == "slime":
		position += dir * move_speed * spd_mult * delta
		if dist < 140.0 and pattern_cd <= 0.0:
			state = "windup"
			state_timer = 0.45
			telegraph_dir = dir
	else:
		if dist > 64.0:
			position += dir * move_speed * spd_mult * delta
		if dist < 90.0 and pattern_cd <= 0.0:
			state = "windup"
			state_timer = 0.65
			telegraph_dir = dir
	return 0

func take_damage(amount: int, from_pos: Vector2) -> void:
	hp = maxi(0, hp - amount)
	hit_flash = 0.12
	var kb := (position - from_pos).normalized() * (10.0 if is_boss else 28.0)
	position += kb
	hp_fill.size.x = (110.0 if is_boss else 52.0) * (float(hp) / float(max_hp))
	if hp <= 0:
		died.emit(self)

func _draw() -> void:
	if state == "windup":
		if enemy_id == "flying-skull":
			draw_circle(Vector2.ZERO, 96.0, Color(1.0, 0.15, 0.18, 0.25))
			draw_arc(Vector2.ZERO, 96.0, 0.0, TAU, 24, Color(1.0, 0.25, 0.25, 0.85), 2.5)
		elif enemy_id == "slime":
			draw_line(Vector2.ZERO, telegraph_dir * 125.0, Color(1.0, 0.25, 0.25, 0.85), 4.0)
		elif is_boss:
			draw_circle(Vector2(0, -18), 76.0, Color(1.0, 0.2, 0.2, 0.28))
