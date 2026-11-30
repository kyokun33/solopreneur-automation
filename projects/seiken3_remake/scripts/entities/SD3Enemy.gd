extends Node2D
class_name SD3Enemy

const PixelFxScript := preload("res://scripts/core/PixelFxPlayer.gd")

signal died(enemy)
signal boss_cast(origin: Vector2, target_pos: Vector2)

var enemy_id: String = "slime"
var enemy_name: String = "라비"
var is_boss: bool = false
var hp: int = 70
var max_hp: int = 70
var atk: int = 12
var xp_reward: int = 22
var luc_reward: int = 35
var move_speed: float = 88.0
var atk_cd: float = 0.0
var boss_cd: float = 2.6
var hit_flash: float = 0.0

var anim: AnimatedSprite2D
var hp_fill: ColorRect
var name_lbl: Label

func setup(kind: String, zone_tier: int, boss: bool) -> void:
	enemy_id = kind
	is_boss = boss
	var night_mult := 1.25 if SD3State.is_night() else 1.0
	if boss:
		enemy_name = "🔥 신수: 풀메탈 해거"
		max_hp = int(420 * night_mult)
		atk = int(22 * night_mult)
		xp_reward = 180
		luc_reward = 450
		move_speed = 68.0
	elif kind == "slime":
		enemy_name = "마나의 라비"
		max_hp = int((55 + zone_tier * 25) * night_mult)
		atk = int((10 + zone_tier * 4) * night_mult)
		xp_reward = 22 + zone_tier * 12
		luc_reward = 35 + zone_tier * 20
		move_speed = 82.0
	elif kind == "bat":
		enemy_name = "동굴 배트"
		max_hp = int((48 + zone_tier * 22) * night_mult)
		atk = int((12 + zone_tier * 4) * night_mult)
		xp_reward = 26 + zone_tier * 12
		luc_reward = 42 + zone_tier * 20
		move_speed = 112.0
	else:
		enemy_name = "마계 기사 해골"
		max_hp = int((85 + zone_tier * 32) * night_mult)
		atk = int((16 + zone_tier * 5) * night_mult)
		xp_reward = 38 + zone_tier * 16
		luc_reward = 65 + zone_tier * 25
		move_speed = 92.0
	hp = max_hp

	var sh := ColorRect.new()
	sh.size = Vector2(68 if boss else 36, 14 if boss else 10)
	sh.position = Vector2(-sh.size.x * 0.5, 8)
	sh.color = Color(0, 0, 0, 0.45)
	add_child(sh)

	anim = AnimatedSprite2D.new()
	anim.set_script(PixelFxScript)
	anim.set("fx_name", kind)
	anim.scale = Vector2(2.3, 2.3) if boss else Vector2(1.25, 1.25)
	if boss:
		anim.modulate = Color(1.0, 0.72, 0.65)
	add_child(anim)

	var bg := ColorRect.new()
	bg.size = Vector2(88 if boss else 46, 6)
	bg.position = Vector2(-bg.size.x * 0.5, -58 if boss else -34)
	bg.color = Color(0.12, 0.12, 0.15, 0.9)
	add_child(bg)

	hp_fill = ColorRect.new()
	hp_fill.size = bg.size
	hp_fill.position = bg.position
	hp_fill.color = Color(1.0, 0.28, 0.32) if boss else Color(0.35, 0.95, 0.42)
	add_child(hp_fill)

	name_lbl = Label.new()
	name_lbl.text = enemy_name
	name_lbl.position = Vector2(-58 if boss else -36, -80 if boss else -54)
	name_lbl.add_theme_color_override("font_color", Color(1.0, 0.88, 0.35) if boss else Color(0.92, 0.95, 1.0))
	add_child(name_lbl)

func step_ai(target_pos: Vector2, delta: float) -> int:
	if hit_flash > 0.0:
		hit_flash -= delta
		anim.modulate = Color(2.0, 2.0, 2.0) if hit_flash > 0.0 else (Color(1.0, 0.72, 0.65) if is_boss else Color.WHITE)
	if atk_cd > 0.0:
		atk_cd -= delta
	var diff := target_pos - position
	var dist := diff.length()
	if dist > (58.0 if is_boss else 36.0):
		position += diff.normalized() * move_speed * delta
	elif atk_cd <= 0.0:
		atk_cd = 1.25 if is_boss else 1.4
		return atk
	if is_boss:
		boss_cd -= delta
		if boss_cd <= 0.0:
			boss_cd = 2.9
			boss_cast.emit(position, target_pos)
	return 0

func take_damage(amount: int, from_pos: Vector2) -> void:
	hp = maxi(0, hp - amount)
	hit_flash = 0.12
	var kb := (position - from_pos).normalized() * (12.0 if is_boss else 28.0)
	position += kb
	hp_fill.size.x = (88.0 if is_boss else 46.0) * (float(hp) / float(max_hp))
	if hp <= 0:
		died.emit(self)
