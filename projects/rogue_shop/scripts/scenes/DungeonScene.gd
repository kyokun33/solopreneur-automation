extends Node2D

const Loader := preload("res://scripts/core/AssetLoader.gd")
const PixelFxScript := preload("res://scripts/vfx/PixelFxPlayer.gd")
const HeroAnimScript := preload("res://scripts/entities/HeroAnimator.gd")
const AmbientScript := preload("res://scripts/vfx/AmbientWorldFX.gd")
const ArenaScript := preload("res://scripts/vfx/HadesArena.gd")
const EnemyClass := preload("res://scripts/entities/DungeonEnemy.gd")

const MOVE_SPEED := 275.0
const MAX_FLOOR := 6

const BOONS := [
	{"id": "apollo", "title": "☀️ 성광의 축복", "desc": "마법진 범위 +40%\n폭발 데미지 +35%"},
	{"id": "poseidon", "title": "🔥 광전사의 맹약", "desc": "오메가 폭발 치명타 45%\n(2배 데미지!)"},
	{"id": "demeter", "title": "❄️ 서리 마법사의 인장", "desc": "마법진 적 이속 -75%\n검기 공격력 +25%"},
	{"id": "hermes", "title": "⚡ 질풍 검사의 각성", "desc": "공격 쿨다운 -30%\n대시 쿨다운 -35%"},
]

@onready var arena_layer: Node2D = $ArenaLayer
@onready var doors_layer: Node2D = $DoorsLayer
@onready var entities: Node2D = $Entities
@onready var player: Node2D = $Entities/Player
@onready var room_label: Label = $HUD/RoomPanel/RoomLabel
@onready var hp_label: Label = $HUD/BottomLeftHUD/VBox/HpLabel
@onready var skill_label: Label = $HUD/BottomLeftHUD/VBox/SkillLabel
@onready var boon_label: Label = $HUD/BottomLeftHUD/VBox/BoonLabel
@onready var boon_overlay: PanelContainer = $HUD/BoonOverlay
@onready var boon_box: HBoxContainer = $HUD/BoonOverlay/VBox/BoonBox
@onready var victory_overlay: PanelContainer = $HUD/VictoryOverlay
@onready var victory_summary: Label = $HUD/VictoryOverlay/VBox/Summary
@onready var btn_return: Button = $HUD/VictoryOverlay/VBox/BtnReturn

var arena: Node2D
var player_anim: AnimatedSprite2D
var current_floor: int = 1
var current_room_reward: String = "boon"
var hp: int = 100
var max_hp: int = 100
var aim_dir: Vector2 = Vector2.DOWN
var attack_cd: float = 0.0
var cast_cd: float = 0.0
var dash_cd: float = 0.0
var dash_timer: float = 0.0
var dash_vec: Vector2 = Vector2.ZERO
var hitstop_timer: float = 0.0
var shake_timer: float = 0.0
var enemies: Array = []
var active_casts: Array[Dictionary] = []
var projectiles: Array[Dictionary] = []
var active_boons: Array[String] = []
var chamber_doors: Array[Dictionary] = []
var floor_cleared: bool = false
var awaiting_boon: bool = false
var run_gold: int = 0

func _ready() -> void:
	var bg := Sprite2D.new()
	bg.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	bg.texture = Loader.load_tex("res://assets/bg/dungeon_bg.png")
	bg.position = Vector2(640, 360)
	bg.scale = Vector2(1.04, 1.04)
	arena_layer.add_child(bg)

	arena = Node2D.new()
	arena.set_script(ArenaScript)
	arena_layer.add_child(arena)

	var ambient := Node2D.new()
	ambient.set_script(AmbientScript)
	ambient.setup("dungeon")
	add_child(ambient)

	var sh := ColorRect.new()
	sh.size = Vector2(54, 14)
	sh.position = Vector2(-27, -6)
	sh.color = Color(0, 0, 0, 0.5)
	player.add_child(sh)

	player_anim = AnimatedSprite2D.new()
	player_anim.set_script(HeroAnimScript)
	player.add_child(player_anim)

	# 4 medieval dungeon wall torches
	for pos in [Vector2(190, 95), Vector2(1090, 95), Vector2(90, 520), Vector2(1190, 520)]:
		var t := AnimatedSprite2D.new()
		t.set_script(PixelFxScript)
		t.set("fx_name", "torch")
		t.position = pos
		t.scale = Vector2(1.1, 1.1)
		arena_layer.add_child(t)

	max_hp = GameState.hero_max_hp
	hp = max_hp
	btn_return.pressed.connect(func():
		GameState.add_gold(run_gold)
		EventBus.scene_requested.emit("shop")
	)
	_start_floor(1, "boon")

func _start_floor(floor_num: int, reward_kind: String) -> void:
	current_floor = floor_num
	current_room_reward = reward_kind
	floor_cleared = false
	awaiting_boon = false
	boon_overlay.visible = false
	victory_overlay.visible = false
	arena.setup_chamber(floor_num)

	for d in chamber_doors:
		if is_instance_valid(d["node"]):
			d["node"].queue_free()
	chamber_doors.clear()
	for c in active_casts:
		if is_instance_valid(c["vfx"]):
			c["vfx"].queue_free()
	active_casts.clear()
	for pr in projectiles:
		if is_instance_valid(pr["node"]):
			pr["node"].queue_free()
	projectiles.clear()
	for e in enemies:
		if is_instance_valid(e):
			e.queue_free()
	enemies.clear()

	player.position = Vector2(640, 515)
	var realm := "고성 지하 1구역" if floor_num <= 2 else ("타락한 기사단 회랑" if floor_num <= 4 else "마왕성 전초전")
	var reward_txt := _reward_label(reward_kind)
	room_label.text = "  ⚔️ %s - %d번 방 (%d / %d)  |  방 보상: %s" % [realm, floor_num, floor_num, MAX_FLOOR, reward_txt]
	_update_hud()

	if floor_num == 3 or floor_num == MAX_FLOOR:
		_spawn_enemy("flying-skull", Vector2(640, 260), true)
		_spawn_enemy("slime", Vector2(480, 320), false)
		_spawn_enemy("bat", Vector2(800, 320), false)
	else:
		var count := 3 + floor_num
		var pool := ["slime", "bat", "flying-skull"]
		if reward_kind == "monster":
			count += 1
		for i in range(count):
			var kind: String = pool[i % (2 if floor_num < 3 else 3)]
			var pos: Vector2 = arena.clamp_inside_diamond(Vector2(randf_range(380.0, 900.0), randf_range(230.0, 390.0)))
			_spawn_enemy(kind, pos, false)

func _reward_label(kind: String) -> String:
	match kind:
		"boon": return "☀️ 은혜"
		"material": return "⚒️ 재료"
		"monster": return "🐾 희귀 마물"
		"gold": return "💰 황금 상자"
		"shop": return "🏪 상점 귀환"
		_: return "🔥 보스전"

func _spawn_enemy(kind: String, pos: Vector2, is_boss: bool) -> void:
	var e := EnemyClass.new()
	e.setup(kind, current_floor, is_boss)
	e.position = pos
	e.died.connect(_on_enemy_died)
	e.boss_shoot.connect(_on_boss_shoot)
	entities.add_child(e)
	enemies.append(e)

func _on_boss_shoot(origin: Vector2, dir: Vector2) -> void:
	for angle_off in [-0.26, 0.0, 0.26]:
		var b_dir := dir.rotated(angle_off)
		var orb := ColorRect.new()
		orb.size = Vector2(14, 14)
		orb.position = origin - Vector2(7, 7)
		orb.color = Color(1.0, 0.25, 0.35)
		entities.add_child(orb)
		projectiles.append({"node": orb, "pos": origin, "vel": b_dir * 250.0, "life": 3.0})

func _process(delta: float) -> void:
	if shake_timer > 0.0:
		shake_timer -= delta
		position = Vector2(randf_range(-6.0, 6.0), randf_range(-6.0, 6.0))
	else:
		position = Vector2.ZERO

	if hitstop_timer > 0.0:
		hitstop_timer -= delta
		return

	if awaiting_boon:
		return

	if attack_cd > 0.0:
		attack_cd -= delta
	if cast_cd > 0.0:
		cast_cd -= delta
	if dash_cd > 0.0:
		dash_cd -= delta

	var dir := Input.get_vector("move_left", "move_right", "move_up", "move_down")
	if dash_timer > 0.0:
		dash_timer -= delta
		player.position += dash_vec * (MOVE_SPEED * 3.1) * delta
		player_anim.spawn_dash_afterimage(entities, player.position)
	elif dir != Vector2.ZERO:
		aim_dir = dir.normalized()
		if Input.is_key_pressed(KEY_SHIFT) and dash_cd <= 0.0:
			dash_timer = 0.14
			dash_vec = aim_dir
			dash_cd = GameState.hero_dash_cd * (0.65 if "hermes" in active_boons else 1.0)
			SfxManager.play_slash()
			_spawn_vfx("collect-burst", player.position, 0.75)
		else:
			player.position += dir * MOVE_SPEED * delta
	player.position = arena.clamp_inside_diamond(player.position)
	player_anim.update_move(dir, delta)
	_update_hud()

	# Hades-style subtle camera shift following player inside the chamber
	var cam_off := (player.position - Vector2(640, 385)) * -0.06
	arena_layer.position = cam_off
	doors_layer.position = cam_off

	if not floor_cleared:
		if (Input.is_key_pressed(KEY_Q) or Input.is_mouse_button_pressed(MOUSE_BUTTON_RIGHT)) and cast_cd <= 0.0:
			_place_cast_circle()
			cast_cd = 1.6

		if (Input.is_action_just_pressed("attack") or Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT)) and attack_cd <= 0.0:
			if Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT):
				var mouse_dir := (get_global_mouse_position() - player.position)
				if mouse_dir.length_squared() > 4.0:
					aim_dir = mouse_dir.normalized()
			_do_attack()
			attack_cd = 0.34 * (0.7 if "hermes" in active_boons else 1.0)

		if Input.is_key_pressed(KEY_E):
			_try_capture()

		# Trap hazard check
		if arena.step_traps(delta, player.position) and dash_timer <= 0.0:
			_take_player_damage(8)
	else:
		# Walk into one of the Hades reward doors!
		for d in chamber_doors:
			if player.position.distance_to(d["pos"]) < 52.0:
				var rk: String = d["reward"]
				if rk == "shop":
					GameState.add_gold(run_gold)
					EventBus.scene_requested.emit("shop")
				else:
					_start_floor(current_floor + 1, rk)
				return

	# Update Cast circles & slow enemies inside
	for i in range(active_casts.size() - 1, -1, -1):
		active_casts[i]["life"] -= delta
		if active_casts[i]["life"] <= 0.0:
			if is_instance_valid(active_casts[i]["vfx"]):
				active_casts[i]["vfx"].queue_free()
			active_casts.remove_at(i)

	for e in enemies:
		if not is_instance_valid(e):
			continue
		e.slow_mult = 1.0
		for c in active_casts:
			if e.position.distance_to(c["pos"]) <= c["radius"]:
				e.slow_mult = 0.25 if "demeter" in active_boons else 0.5
				break
		var dmg: int = e.step_ai(player.position, delta)
		if dmg > 0 and dash_timer <= 0.0:
			_take_player_damage(dmg)

	for i in range(projectiles.size() - 1, -1, -1):
		var pr: Dictionary = projectiles[i]
		pr["life"] -= delta
		pr["pos"] += pr["vel"] * delta
		if is_instance_valid(pr["node"]):
			pr["node"].position = pr["pos"] - Vector2(7, 7)
		if pr["pos"].distance_to(player.position - Vector2(0, 24)) < 26.0 and dash_timer <= 0.0:
			_take_player_damage(12)
			pr["life"] = 0.0
		if pr["life"] <= 0.0:
			if is_instance_valid(pr["node"]):
				pr["node"].queue_free()
			projectiles.remove_at(i)

func _place_cast_circle() -> void:
	SfxManager.play_capture()
	var cast_pos: Vector2 = arena.clamp_inside_diamond(player.position + aim_dir * 85.0)
	var radius := 155.0 if "apollo" in active_boons else 115.0
	var vfx_sc := 1.8 if "apollo" in active_boons else 1.35
	var vfx := _spawn_vfx("rune-circle", cast_pos, vfx_sc)
	vfx.z_index = -1
	active_casts.append({"pos": cast_pos, "radius": radius, "vfx": vfx, "life": 6.0})
	_spawn_floating_text("✨ 마법진 설치!", cast_pos + Vector2(-45, -35), Color(0.75, 0.55, 1.0))

func _do_attack() -> void:
	SfxManager.play_slash()
	player_anim.play_attack(aim_dir)
	# Hades-style forward attack lunge!
	player.position = arena.clamp_inside_diamond(player.position + aim_dir * 16.0)
	var slash_pos := player.position + Vector2(0, -32) + aim_dir * 64.0
	var vfx := _spawn_vfx("double-slash", slash_pos, 1.35)
	vfx.rotation = aim_dir.angle()

	var hit_any := false
	var base_atk := int(GameState.hero_atk * (1.25 if "demeter" in active_boons else 1.0))
	for e in enemies.duplicate():
		if not is_instance_valid(e):
			continue
		if e.position.distance_to(slash_pos) <= (130.0 if e.is_boss else 110.0):
			var dmg := base_atk + randi_range(-3, 6)
			e.take_damage(dmg, player.position)
			_spawn_floating_text("-%d" % dmg, e.position + Vector2(0, -35), Color(1.0, 0.85, 0.2))
			hit_any = true

	# Breakable urns!
	for u_pos in arena.hit_urns(slash_pos, 95.0):
		_spawn_vfx("collect-burst", u_pos, 0.9)
		SfxManager.play_coin()
		run_gold += 12
		_spawn_floating_text("+12G (항아리)", u_pos + Vector2(-35, -25), Color(1.0, 0.9, 0.4))

	for i in range(active_casts.size() - 1, -1, -1):
		var c: Dictionary = active_casts[i]
		if slash_pos.distance_to(c["pos"]) <= c["radius"] + 55.0:
			_trigger_omega_explosion(c["pos"], c["radius"])
			if is_instance_valid(c["vfx"]):
				c["vfx"].queue_free()
			active_casts.remove_at(i)
			hit_any = true

	if hit_any:
		SfxManager.play_hit()
		hitstop_timer = 0.045
		shake_timer = 0.12

func _trigger_omega_explosion(pos: Vector2, radius: float) -> void:
	_spawn_vfx("big-explosion", pos, 1.55 if "apollo" in active_boons else 1.25)
	if "demeter" in active_boons:
		_spawn_vfx("frost-nova", pos, 1.3)
	SfxManager.play_levelup()
	hitstop_timer = 0.08
	shake_timer = 0.22

	var mult := 2.6 * (1.35 if "apollo" in active_boons else 1.0)
	var is_crit := ("poseidon" in active_boons) and (randf() < 0.45)
	if is_crit:
		mult *= 1.8
	var dmg := int(GameState.hero_atk * mult)
	_spawn_floating_text("💥 오메가 대폭발! (%d)" % dmg, pos + Vector2(-70, -55), Color(1.0, 0.45, 0.95) if not is_crit else Color(1.0, 0.9, 0.2))

	for e in enemies.duplicate():
		if not is_instance_valid(e):
			continue
		if e.position.distance_to(pos) <= radius + 45.0:
			e.take_damage(dmg, pos)

func _try_capture() -> void:
	for e in enemies.duplicate():
		if not is_instance_valid(e):
			continue
		if e.can_capture() and e.position.distance_to(player.position) <= 135.0:
			SfxManager.play_capture()
			_spawn_vfx("magic-circle-cast", e.position, 1.4)
			GameState.captured_monsters.append({
				"id": e.enemy_id,
				"name": e.enemy_name,
				"base_price": e.base_price,
			})
			_spawn_floating_text("포획 성공! (%s)" % e.enemy_name, e.position + Vector2(-40, -50), Color(0.4, 1.0, 0.9))
			enemies.erase(e)
			e.queue_free()
			_check_floor_clear()
			return

func _on_enemy_died(e) -> void:
	_spawn_vfx("small-explosion", e.position, 1.2 if e.is_boss else 0.8)
	_spawn_vfx("collect-burst", e.position, 1.0)
	SfxManager.play_coin()
	run_gold += e.gold_reward
	GameState.add_material(e.drop_mat, 2 if e.is_boss else 1)
	if randf() < 0.45:
		GameState.add_material("iron_ore", 1)
	_spawn_floating_text("+%dG  재료획득!" % e.gold_reward, e.position + Vector2(-30, -30), Color(0.5, 1.0, 0.5))
	enemies.erase(e)
	e.queue_free()
	_check_floor_clear()

func _check_floor_clear() -> void:
	if not enemies.is_empty() or floor_cleared:
		return
	floor_cleared = true

	# Grant current room reward!
	if current_room_reward == "material":
		GameState.add_material("iron_ore", 3)
		GameState.add_material("bone_shard", 2)
		_spawn_floating_text("⚒️ 보상: 철광석×3, 뼈×2!", player.position + Vector2(-80, -65), Color(0.6, 0.9, 1.0))
	elif current_room_reward == "gold":
		run_gold += 120
		_spawn_floating_text("💰 보상: +120G!", player.position + Vector2(-50, -65), Color(1.0, 0.9, 0.3))

	if current_floor >= MAX_FLOOR:
		victory_overlay.visible = true
		victory_summary.text = "획득 골드: +%dG | 포획 몬스터: %d마리" % [run_gold, GameState.captured_monsters.size()]
		return

	if current_room_reward == "boon":
		_open_boon_picker()
	else:
		_spawn_reward_doors()

func _open_boon_picker() -> void:
	awaiting_boon = true
	boon_overlay.visible = true
	for c in boon_box.get_children():
		c.queue_free()
	var pool := BOONS.duplicate()
	pool.shuffle()
	for i in range(min(3, pool.size())):
		var b: Dictionary = pool[i]
		var btn := Button.new()
		btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		btn.text = "%s\n%s" % [b["title"], b["desc"]]
		var bid: String = b["id"]
		btn.pressed.connect(func():
			if bid not in active_boons:
				active_boons.append(bid)
			SfxManager.play_levelup()
			boon_label.text = "✨ 은혜: " + ", ".join(active_boons)
			boon_overlay.visible = false
			awaiting_boon = false
			_spawn_reward_doors()
		)
		boon_box.add_child(btn)

func _spawn_reward_doors() -> void:
	# Hades-style walk-through reward doors along the upper-left, top, and upper-right diamond edges!
	var door_specs := [
		{"pos": Vector2(340, 175), "reward": "boon", "title": "☀️ 축복의 문"},
		{"pos": Vector2(640, 175), "reward": "material", "title": "⚒️ 재료의 문"},
		{"pos": Vector2(940, 175), "reward": "shop" if current_floor >= 2 else "gold", "title": ("🏪 상점 귀환 문" if current_floor >= 2 else "💰 황금의 문")},
	]
	if current_floor == 2 or current_floor == 5:
		door_specs = [{"pos": Vector2(640, 175), "reward": "boss", "title": "🔥 보스의 문 (입장!)"}]
	elif current_floor == 3:
		door_specs[1] = {"pos": Vector2(640, 175), "reward": "monster", "title": "🐾 마물 조련 문"}

	for ds in door_specs:
		var node := Node2D.new()
		node.position = ds["pos"]
		doors_layer.add_child(node)

		var pfx := AnimatedSprite2D.new()
		pfx.set_script(PixelFxScript)
		pfx.set("fx_name", "portal")
		pfx.scale = Vector2(1.45, 1.45)
		node.add_child(pfx)

		var lbl := Label.new()
		lbl.text = ds["title"] + "\n(걸어가서 입장)"
		lbl.position = Vector2(-58, -72)
		lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		lbl.add_theme_color_override("font_color", Color(1.0, 0.92, 0.45))
		node.add_child(lbl)

		chamber_doors.append({"pos": ds["pos"], "reward": ds["reward"], "node": node})

func _take_player_damage(amount: int) -> void:
	hp = max(0, hp - amount)
	_update_hud()
	_spawn_floating_text("-%d" % amount, player.position + Vector2(0, -40), Color(1.0, 0.25, 0.25))
	shake_timer = 0.1
	if hp <= 0:
		GameState.add_gold(int(run_gold * 0.5))
		EventBus.log_message.emit("체력 고갈로 상점으로 긴급 귀환했습니다 (+%dG)" % int(run_gold * 0.5))
		EventBus.scene_requested.emit("shop")

func _update_hud() -> void:
	hp_label.text = "❤️ HP: %d / %d  |  ⚔️ ATK: %d  |  💰 +%dG" % [hp, max_hp, GameState.hero_atk, run_gold]
	var q_txt := "준비완료" if cast_cd <= 0.0 else "%.1fs" % cast_cd
	var d_txt := "준비완료" if dash_cd <= 0.0 else "%.1fs" % dash_cd
	skill_label.text = "[Q/우클릭] 마법진(%s)  |  [Shift] 대시(%s)" % [q_txt, d_txt]

func _spawn_vfx(fx_name: String, pos: Vector2, sc: float) -> AnimatedSprite2D:
	var vfx := AnimatedSprite2D.new()
	vfx.set_script(PixelFxScript)
	vfx.set("fx_name", fx_name)
	vfx.set("free_on_finish", true)
	vfx.position = pos
	vfx.scale = Vector2(sc, sc)
	entities.add_child(vfx)
	return vfx

func _spawn_floating_text(txt: String, pos: Vector2, col: Color) -> void:
	var lbl := Label.new()
	lbl.text = txt
	lbl.position = pos
	lbl.add_theme_color_override("font_color", col)
	entities.add_child(lbl)
	var tw := create_tween()
	tw.tween_property(lbl, "position:y", pos.y - 28.0, 0.55)
	tw.parallel().tween_property(lbl, "modulate:a", 0.0, 0.55)
	tw.tween_callback(lbl.queue_free)
