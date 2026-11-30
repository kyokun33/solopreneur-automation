extends AnimatedSprite2D
class_name HeroAnimator

const Loader := preload("res://scripts/core/AssetLoader.gd")

var current_dir_col: int = 0 # 0=down, 1=down-right, 2=right, 3=up-right, 4=up
var is_flipped: bool = false
var is_attacking: bool = false
var idle_time: float = 0.0
var walk_time: float = 0.0
var base_scale_val: float = 0.92

func _ready() -> void:
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	offset = Vector2(0, -48)
	scale = Vector2(base_scale_val, base_scale_val)
	_build_animations()
	play("idle_0")

func _build_animations() -> void:
	var walk_tex := Loader.load_tex("res://assets/sprites/hero_sd_walk.png")
	var atk_tex := Loader.load_tex("res://assets/sprites/hero_sd_attack.png")
	var sf := SpriteFrames.new()

	for col in range(5):
		var idle_name := "idle_%d" % col
		sf.add_animation(idle_name)
		sf.set_animation_speed(idle_name, 4.0)
		sf.set_animation_loop(idle_name, true)
		var f0 := AtlasTexture.new()
		f0.atlas = walk_tex
		f0.region = Rect2(col * 128, 0, 128, 128)
		sf.add_frame(idle_name, f0)

		var walk_name := "walk_%d" % col
		sf.add_animation(walk_name)
		sf.set_animation_speed(walk_name, 10.0)
		sf.set_animation_loop(walk_name, true)
		for row in range(2):
			var wf := AtlasTexture.new()
			wf.atlas = walk_tex
			wf.region = Rect2(col * 128, row * 128, 128, 128)
			sf.add_frame(walk_name, wf)

		var atk_name := "attack_%d" % col
		sf.add_animation(atk_name)
		sf.set_animation_speed(atk_name, 16.0)
		sf.set_animation_loop(atk_name, false)
		for row in range(2):
			var af := AtlasTexture.new()
			af.atlas = atk_tex
			af.region = Rect2(col * 128, row * 128, 128, 128)
			sf.add_frame(atk_name, af)

	sprite_frames = sf
	animation_finished.connect(_on_anim_finished)

func set_direction_from_vector(dir: Vector2) -> void:
	if dir.length_squared() < 0.01:
		return
	var ang := rad_to_deg(dir.angle())
	if ang >= 67.5 and ang < 112.5:
		current_dir_col = 0; is_flipped = false
	elif ang >= 22.5 and ang < 67.5:
		current_dir_col = 1; is_flipped = false
	elif ang >= 112.5 and ang < 157.5:
		current_dir_col = 1; is_flipped = true
	elif ang >= -22.5 and ang < 22.5:
		current_dir_col = 2; is_flipped = false
	elif ang >= 157.5 or ang < -157.5:
		current_dir_col = 2; is_flipped = true
	elif ang >= -67.5 and ang < -22.5:
		current_dir_col = 3; is_flipped = false
	elif ang >= -157.5 and ang < -112.5:
		current_dir_col = 3; is_flipped = true
	else:
		current_dir_col = 4; is_flipped = false
	flip_h = is_flipped

func update_move(dir: Vector2, delta: float = 0.016) -> void:
	idle_time += delta
	if is_attacking:
		return
	if dir.length_squared() > 0.01:
		set_direction_from_vector(dir)
		walk_time += delta * 18.0
		var anim := "walk_%d" % current_dir_col
		if animation != anim or not is_playing():
			play(anim)
		# Dynamic Hades-style run lean + bounce
		rotation = lerpf(rotation, dir.x * 0.09, 12.0 * delta)
		position.y = -absf(sin(walk_time)) * 5.0
		scale = Vector2(base_scale_val * 1.04, base_scale_val * 0.96)
	else:
		var anim := "idle_%d" % current_dir_col
		if animation != anim:
			play(anim)
		rotation = lerpf(rotation, 0.0, 12.0 * delta)
		position.y = lerpf(position.y, 0.0, 12.0 * delta)
		# Subtle breathing squash & stretch
		var breath := sin(idle_time * 3.5) * 0.025
		scale = Vector2(base_scale_val * (1.0 - breath), base_scale_val * (1.0 + breath))

func play_attack(dir: Vector2 = Vector2.ZERO) -> void:
	if dir.length_squared() > 0.01:
		set_direction_from_vector(dir)
	is_attacking = true
	rotation = dir.x * 0.14
	scale = Vector2(base_scale_val * 1.15, base_scale_val * 0.88)
	play("attack_%d" % current_dir_col)
	var tw := create_tween()
	tw.tween_property(self, "scale", Vector2(base_scale_val, base_scale_val), 0.16)

func spawn_dash_afterimage(parent_node: Node2D, world_pos: Vector2) -> void:
	if not sprite_frames or not sprite_frames.has_animation(animation):
		return
	var ghost := Sprite2D.new()
	ghost.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	ghost.texture = sprite_frames.get_frame_texture(animation, frame)
	ghost.flip_h = flip_h
	ghost.offset = offset
	ghost.scale = scale
	ghost.position = world_pos
	ghost.modulate = Color(1.0, 0.25, 0.35, 0.55)
	parent_node.add_child(ghost)
	var tw := ghost.create_tween()
	tw.tween_property(ghost, "modulate:a", 0.0, 0.22)
	tw.tween_callback(ghost.queue_free)

func _on_anim_finished() -> void:
	if is_attacking:
		is_attacking = false
		rotation = 0.0
		play("idle_%d" % current_dir_col)
