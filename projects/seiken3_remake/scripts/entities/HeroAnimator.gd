extends AnimatedSprite2D
class_name HeroAnimator

## Brand-New 16-bit SNES JRPG Seiken Densetsu 3 Style Hero Animator
## Uses res://assets/sprites/sd3_hero_sheet.png (4x1 frames, 96x96 each):
## Frame 0: Down Idle | Frame 1: Down Walk | Frame 2: Side Walk | Frame 3: Sword Attack

const Loader := preload("res://scripts/core/AssetLoader.gd")

var is_attacking: bool = false
var attack_timer: float = 0.0
var bob_acc: float = 0.0
var base_scale: Vector2 = Vector2(0.85, 0.85)

func _ready() -> void:
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	offset = Vector2(0, -40)
	scale = base_scale
	_build_animations()
	play("idle")

func _build_animations() -> void:
	var sf := SpriteFrames.new()
	var tex: Texture2D = Loader.load_tex("res://assets/sprites/sd3_hero_sheet.png")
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
	attack_timer = 0.22
	flip_h = aim_dir.x < 0.0
	play("attack")
