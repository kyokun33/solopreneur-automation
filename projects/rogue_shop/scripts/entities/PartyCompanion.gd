extends Node2D
class_name PartyCompanion

## Seiken Densetsu 3 Style AI Party Companion!
## Follows hero in dungeon, attacks nearby enemies, and triggers Light (Heal) / Dark (Shadow Crit) aura.

const PixelFxScript := preload("res://scripts/vfx/PixelFxPlayer.gd")

var comp_id: String = "slime"
var comp_name: String = "동료 슬라임"
var alignment: String = "light" # "light" | "dark"
var atk: int = 14
var is_mutant: bool = false
var slot_index: int = 0
var attack_cd: float = 0.0
var aura_cd: float = 6.5

var anim: AnimatedSprite2D
var tag: Label

func setup(data: Dictionary, idx: int) -> void:
	comp_id = str(data.get("id", "slime"))
	comp_name = str(data.get("name", "동료"))
	alignment = str(data.get("alignment", "light"))
	atk = int(data.get("atk", 14))
	is_mutant = bool(data.get("mutant", false))
	slot_index = idx

	var sh := ColorRect.new()
	sh.size = Vector2(34, 10)
	sh.position = Vector2(-17, 6)
	sh.color = Color(0, 0, 0, 0.42)
	add_child(sh)

	anim = AnimatedSprite2D.new()
	anim.set_script(PixelFxScript)
	anim.set("fx_name", comp_id)
	anim.scale = Vector2(1.05, 1.05)
	if is_mutant:
		anim.modulate = Color(1.0, 0.92, 0.45)
	elif alignment == "light":
		anim.modulate = Color(0.85, 1.0, 0.95)
	else:
		anim.modulate = Color(0.85, 0.55, 1.0)
	add_child(anim)

	tag = Label.new()
	tag.text = "☀️" if alignment == "light" else "🌙"
	tag.position = Vector2(-10, -44)
	add_child(tag)

func step_companion(delta: float, hero_pos: Vector2, enemies: Array) -> Dictionary:
	# Returns {"hit_enemy": Node, "dmg": int, "heal_hero": int}
	var res := {"hit_enemy": null, "dmg": 0, "heal_hero": 0}
	if attack_cd > 0.0:
		attack_cd -= delta
	if aura_cd > 0.0:
		aura_cd -= delta

	# Light companions periodically heal the hero!
	if alignment == "light" and aura_cd <= 0.0:
		aura_cd = 7.5
		res["heal_hero"] = 10 if is_mutant else 6

	# Find nearest alive enemy
	var target = null
	var best_dist := 340.0
	for e in enemies:
		if is_instance_valid(e):
			var d := position.distance_to(e.position)
			if d < best_dist:
				best_dist = d
				target = e

	if target != null:
		var dir: Vector2 = (target.position - position)
		if dir.length() > 48.0:
			position += dir.normalized() * 195.0 * delta
		elif attack_cd <= 0.0:
			attack_cd = 1.05 if alignment == "dark" else 1.25
			var dmg := atk + randi_range(-2, 4)
			if alignment == "dark" and randf() < 0.35:
				dmg = int(dmg * 1.7)
			res["hit_enemy"] = target
			res["dmg"] = dmg
	else:
		var follow_off := Vector2(-58.0 if slot_index == 0 else 58.0, 26.0)
		var dest := hero_pos + follow_off
		if position.distance_to(dest) > 12.0:
			position = position.lerp(dest, minf(1.0, delta * 5.0))

	return res
