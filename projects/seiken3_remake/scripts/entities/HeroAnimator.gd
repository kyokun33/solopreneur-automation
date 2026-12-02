extends AnimatedSprite2D
class_name HeroAnimator

## High-Detail 16-bit SNES Pixel Art Hero Animator
## Supports Swordsman (hero_swordsman.png), Brawler (hero_brawler.png), and Mage (hero_mage.png)!

const Loader := preload("res://scripts/core/AssetLoader.gd")
const HeroDBScript := preload("res://scripts/data/HeroDB.gd")

var hero_id: String = "duran"
var is_attacking: bool = false
var attack_timer: float = 0.0
var hit_flash: float = 0.0
var bob_acc: float = 0.0

func setup(hid: String) -> void:
	hero_id = hid
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	offset = Vector2(0, -40)
	scale = Vector2(0.88, 0.88)
	_build_animations()
	play("idle")

func _build_animations() -> void:
	var sf := SpriteFrames.new()
	var tpl: Dictionary = HeroDBScript.get_hero(hero_id)
	var path: String = str(tpl.get("sheet", "res://assets/sprites/hero_swordsman.png"))
	var tex: Texture2D = Loader.load_tex(path)
	if not tex:
		sprite_frames = sf
		return

	var frames: Array[AtlasTexture] = []
	for i in range(4):
		var at := AtlasTexture.new()
		at.atlas = tex
		at.region = Rect2(i * 96, 0, 96, 96)
		frames.append(at)

	sf.add_animation("idle")
	sf.set_animation_speed("idle", 2.0)
	sf.add_frame("idle", frames[0])

	sf.add_animation("walk_down")
	sf.set_animation_speed("walk_down", 8.0)
	sf.add_frame("walk_down", frames[0])
	sf.add_frame("walk_down", frames[1])

	sf.add_animation("walk_side")
	sf.set_animation_speed("walk_side", 8.0)
	sf.add_frame("walk_side", frames[2])
	sf.add_frame("walk_side", frames[0])

	sf.add_animation("attack")
	sf.set_animation_loop("attack", false)
	sf.set_animation_speed("attack", 10.0)
	sf.add_frame("attack", frames[3])
	sf.add_frame("attack", frames[0])

	sprite_frames = sf

func update_move(dir: Vector2, delta: float) -> void:
	if hit_flash > 0.0:
		hit_flash -= delta
		modulate = Color(2.0, 2.0, 2.0) if hit_flash > 0.0 else Color.WHITE
	if is_attacking:
		attack_timer -= delta
		if attack_timer <= 0.0:
			is_attacking = false
		else:
			return

	if dir.length_squared() < 0.01:
		bob_acc = 0.0
		position.y = 0.0
		if animation != "idle":
			play("idle")
		return

	bob_acc += delta * 14.0
	position.y = -absf(sin(bob_acc)) * 4.0

	if absf(dir.x) > absf(dir.y) * 0.7:
		flip_h = dir.x < 0.0
		if animation != "walk_side":
			play("walk_side")
	else:
		flip_h = false
		if animation != "walk_down":
			play("walk_down")

func play_attack(aim_dir: Vector2) -> void:
	is_attacking = true
	attack_timer = 0.24
	flip_h = aim_dir.x < 0.0
	play("attack")

func flash_hit() -> void:
	hit_flash = 0.14
	modulate = Color(2.0, 2.0, 2.0)
