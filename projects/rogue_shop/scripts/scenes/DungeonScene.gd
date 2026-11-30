extends Node2D

const Loader := preload("res://scripts/core/AssetLoader.gd")
const PixelFxScript := preload("res://scripts/vfx/PixelFxPlayer.gd")
const HeroAnimScript := preload("res://scripts/entities/HeroAnimator.gd")
const AmbientScript := preload("res://scripts/vfx/AmbientWorldFX.gd")
const ArenaScript := preload("res://scripts/vfx/HadesArena.gd")
const EnemyClass := preload("res://scripts/entities/DungeonEnemy.gd")
const RingUIScript := preload("res://scripts/vfx/RingCommandUI.gd")
const CompanionScript := preload("res://scripts/entities/PartyCompanion.gd")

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
@onready var controls_label: Label = $HUD/ControlsLabel
@onready var boon_overlay: PanelContainer = $HUD/BoonOverlay
@onready var boon_box: HBoxContainer = $HUD/BoonOverlay/VBox/BoonBox
@onready var victory_overlay: PanelContainer = $HUD/VictoryOverlay
@onready var victory_summary: Label = $HUD/VictoryOverlay/VBox/Summary
@onready var btn_return: Button = $HUD/VictoryOverlay/VBox/BtnReturn

var arena: Node2D
var ring_ui: Node2D
var player_anim: AnimatedSprite2D
var charge_bar_bg: ColorRect
var charge_bar_fill: ColorRect
var charge_pct_label: Label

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
var rage_timer: float = 0.0
var hitstop_timer: float = 0.0
var shake_timer: float = 0.0

# Seiken Densetsu 2 100% Charge Gauge
var is_charging: bool = false
var charge_val: float = 0.0
var charge_notified: bool = false

var enemies: Array = []
var companions: Array = []
var active_casts: Array[Dictionary] = []
var projectiles: Array[Dictionary] = []
var active_boons: Array[String] = []
var chamber_doors: Array[Dictionary] = []
var floor_cleared: bool = false
var awaiting_boon: bool = false
var ring_paused: bool = false
var run_gold: int = 0
var run_pots: int = 0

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

	# Seiken 2 Charge Gauge UI under Hero
	charge_bar_bg = ColorRect.new()
	charge_bar_bg.size = Vector2(64, 7)
	charge_bar_bg.position = Vector2(-32, 12)
	charge_bar_bg.color = Color(0.1, 0.1, 0.14, 0.85)
	charge_bar_bg.visible = false
	player.add_child(charge_bar_bg)

	charge_bar_fill = ColorRect.new()
	charge_bar_fill.size = Vector2(0, 7)
	charge_bar_fill.position = Vector2(-32, 12)
	charge_bar_fill.color = Color(1.0, 0.85, 0.25)
	charge_bar_fill.visible = false
	player.add_child(charge_bar_fill)

	charge_pct_label = Label.new()
	charge_pct_label.position = Vector2(-26, 20)
	charge_pct_label.add_theme_color_override("font_color", Color(1.0, 0.92, 0.35))
	charge_pct_label.visible = false
	player.add_child(charge_pct_label)

	# Seiken 2 Ring Command UI
	ring_ui = Node2D.new()
	ring_ui.set_script(RingUIScript)
	ring_ui.command_selected.connect(_on_ring_command)
	ring_ui.closed.connect(func(): ring_paused = false)
	add_child(ring_ui)

	# 4 medieval dungeon wall torches
	for pos in [Vector2(190, 95), Vector2(1090, 95), Vector2(90, 520), Vector2(1190, 520)]:
		var t := AnimatedSprite2D.new()
		t.set_script(PixelFxScript)
		t.set("fx_name", "torch")
		t.position = pos
		t.scale = Vector2(1.1, 1.1)
		arena_layer.add_child(t)

	# Spawn Seiken Densetsu 3 Party Companions!
	_spawn_party_companions()

	controls_label.text = "WASD:이동 | Shift:대시 | Space/좌클릭(꾹=100%회전베기!) | Q/우클릭:마법진 | Tab:링커맨드 | E:포획"
	max_hp = GameState.hero_max_hp
	hp = max_hp
	btn_return.pressed.connect(func():
		_bank_run_loot()
		GameState.dungeon_clears += 1
		SaveSystem.save_game()
		EventBus.scene_requested.emit("shop")
	)
	_start_floor(1, "boon")

func _spawn_party_companions() -> void:
	for c in companions:
		if is_instance_valid(c):
			c.queue_free()
	companions.clear()
	for i in range(GameState.party_companions.size()):
		var cdata: Dictionary = GameState.party_companions[i]
		var comp := Node2D.new()
		comp.set_script(CompanionScript)
		comp.setup(cdata, i)
		comp.position = Vector2(580 + i * 120, 535)
		entities.add_child(comp)
		companions.append(comp)

func _bank_run_loot() -> void:
	GameState.add_gold(run_gold)
	for i in range(run_pots):
		GameState.add_unidentified_pot(2 if current_floor >= 4 else 1)
	run_gold = 0
	run_pots = 0
	SaveSystem.save_game()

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

	player.position = Vector2(640, 520)
	for i in range(companions.size()):
		if is_instance_valid(companions[i]):
			companions[i].position = player.position + Vector2(-55 if i == 0 else 55, 22)

	var realm := "마나의 숲 유적" if floor_num <= 2 else ("시렌의 미궁 회랑" if floor_num <= 4 else "마왕성 성광/암흑 전당")
	var reward_txt := _reward_label(reward_kind)
	room_label.text = "  ⚔️ %s - %d번 방 (%d/%d) | 보상: %s | 🏺미확인:%d" % [realm, floor_num, floor_num, MAX_FLOOR, reward_txt, run_pots]
	_update_hud()

	if floor_num == 3 or floor_num == MAX_FLOOR:
		_spawn_enemy("flying-skull", Vector2(640, 235), true)
		_spawn_enemy("slime", Vector2(470, 310), false)
		_spawn_enemy("bat", Vector2(810, 310), false)
	else:
		var count := 3 + floor_num
		var pool := ["slime", "bat", "flying-skull"]
		if reward_kind == "monster":
			count += 1
		for i in range(count):
			var kind: String = pool[i % (2 if floor_num < 3 else 3)]
			var pos: Vector2 = arena.clamp_inside_diamond(Vector2(randf_range(380.0, 900.0), randf_range(220.0, 380.0)))
			_spawn_enemy(kind, pos, false)

func _reward_label(kind: String) -> String:
	match kind:
		"boon": return "☀️ 은혜"
		"material": return "⚒️ 재료"
		"monster": return "🐾 희귀 마물"
		"gold": return "💰 황금 상자"
		"pot": return "🏺 미확인 항아리"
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

func _unhandled_input(event: InputEvent) -> void:
	if awaiting_boon or victory_overlay.visible:
		return
	if event is InputEventKey and event.pressed and not event.echo:
		if event.keycode == KEY_TAB:
			if ring_paused:
				ring_ui.close_ring()
			else:
				ring_paused = true
				is_charging = false
				charge_val = 0.0
				_update_charge_ui()
				ring_ui.open_at(player.position)
			get_viewport().set_input_as_handled()
			return
		if ring_paused:
			if event.keycode == KEY_A or event.keycode == KEY_LEFT:
				ring_ui.rotate_selection(-1)
			elif event.keycode == KEY_D or event.keycode == KEY_RIGHT:
				ring_ui.rotate_selection(1)
			elif event.keycode == KEY_SPACE or event.keycode == KEY_ENTER:
				ring_ui.confirm_selection()
			elif event.keycode == KEY_ESCAPE:
				ring_ui.close_ring()
			get_viewport().set_input_as_handled()

func _on_ring_command(cmd_id: String) -> void:
	ring_paused = false
	match cmd_id:
		"hp_potion":
			if GameState.consume_good("hp_potion"):
				var heal := 55 if GameState.hero_class == "light" else 45
				hp = min(max_hp, hp + heal)
				SfxManager.play_levelup()
				_spawn_vfx("collect-burst", player.position, 1.1)
				_spawn_floating_text("🧪 체력 회복 +%d!" % heal, player.position + Vector2(-45, -55), Color(0.4, 1.0, 0.6))
			else:
				_spawn_floating_text("⚠️ 체력 물약 없음!", player.position + Vector2(-45, -55), Color(1.0, 0.4, 0.4))
		"elixir":
			if GameState.consume_good("elixir"):
				hp = max_hp
				SfxManager.play_jackpot()
				_spawn_vfx("frost-nova", player.position, 1.2)
				_spawn_floating_text("✨ 엘릭서 HP 100% 완전회복!", player.position + Vector2(-75, -60), Color(0.45, 1.0, 0.85))
			else:
				_spawn_floating_text("⚠️ 엘릭서 없음! (공방 합성)", player.position + Vector2(-65, -55), Color(1.0, 0.4, 0.4))
		"rage_potion":
			if GameState.consume_good("rage_potion"):
				rage_timer = 12.0
				SfxManager.play_levelup()
				_spawn_vfx("small-explosion", player.position, 1.0)
				_spawn_floating_text("🔥 광폭화 발동! 12초간 ATK 1.6배!", player.position + Vector2(-80, -60), Color(1.0, 0.6, 0.2))
			else:
				_spawn_floating_text("⚠️ 광폭 영약 없음!", player.position + Vector2(-45, -55), Color(1.0, 0.4, 0.4))
		"party_burst":
			if companions.is_empty():
				_spawn_floating_text("⚠️ 동행 동료 없음! (공방에서 편성)", player.position + Vector2(-85, -55), Color(1.0, 0.6, 0.4))
			else:
				SfxManager.play_jackpot()
				for comp in companions:
					if is_instance_valid(comp):
						_spawn_vfx("big-explosion", comp.position, 1.1)
						for e in enemies.duplicate():
							if is_instance_valid(e) and e.position.distance_to(comp.position) < 220.0:
								var cdmg := int(comp.atk * 2.5)
								e.take_damage(cdmg, comp.position)
								_spawn_floating_text("🐾-%d!" % cdmg, e.position + Vector2(0, -35), Color(0.55, 0.85, 1.0))
				_spawn_floating_text("🐾 성검전설 파티 합동기!!", player.position + Vector2(-70, -65), Color(0.6, 0.9, 1.0))
		"escape_scroll":
			if GameState.consume_good("escape_scroll"):
				SfxManager.play_jackpot()
				_bank_run_loot()
				EventBus.log_message.emit("📜 귀환 두루마리로 모든 전리품과 미확인 항아리를 안전하게 가져왔습니다!")
				EventBus.scene_requested.emit("shop")
			else:
				_spawn_floating_text("⚠️ 귀환 두루마리 없음!", player.position + Vector2(-55, -55), Color(1.0, 0.4, 0.4))
	_update_hud()

func _process(delta: float) -> void:
	if shake_timer > 0.0:
		shake_timer -= delta
		position = Vector2(randf_range(-6.0, 6.0), randf_range(-6.0, 6.0))
	else:
		position = Vector2.ZERO

	if hitstop_timer > 0.0:
		hitstop_timer -= delta
		return

	if awaiting_boon or ring_paused or victory_overlay.visible:
		return

	if attack_cd > 0.0:
		attack_cd -= delta
	if cast_cd > 0.0:
		cast_cd -= delta
	if dash_cd > 0.0:
		dash_cd -= delta
	if rage_timer > 0.0:
		rage_timer -= delta

	var dir := Input.get_vector("move_left", "move_right", "move_up", "move_down")
	var move_mult := 0.65 if is_charging else 1.0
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
			player.position += dir * MOVE_SPEED * move_mult * delta
	player.position = arena.clamp_inside_diamond(player.position)
	player_anim.update_move(dir, delta)

	# Seiken 2/3 Mana Healing Shrine check
	if arena.check_mana_shrine(player.position):
		var heal := 30 if GameState.hero_class == "light" else 22
		hp = min(max_hp, hp + heal)
		SfxManager.play_levelup()
		_spawn_vfx("collect-burst", player.position, 1.2)
		_spawn_floating_text("🌿 마나의 샘! HP +%d" % heal, player.position + Vector2(-55, -55), Color(0.35, 1.0, 0.72))

	# Subtle camera shift
	var cam_off := (player.position - Vector2(640, 385)) * -0.055
	arena_layer.position = cam_off
	doors_layer.position = cam_off

	if not floor_cleared:
		if (Input.is_key_pressed(KEY_Q) or Input.is_mouse_button_pressed(MOUSE_BUTTON_RIGHT)) and cast_cd <= 0.0:
			_place_cast_circle()
			cast_cd = 1.6

		# Seiken Densetsu 2 Charge Gauge: Hold Space/Left-Click -> 100% Whirlwind Slash!
		var atk_held := Input.is_action_pressed("attack") or Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT)
		if atk_held:
			if Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT):
				var mouse_dir := (get_global_mouse_position() - player.position)
				if mouse_dir.length_squared() > 4.0:
					aim_dir = mouse_dir.normalized()
			if not is_charging and attack_cd <= 0.0:
				is_charging = true
				charge_val = 0.0
				charge_notified = false
			if is_charging:
				charge_val = minf(1.0, charge_val + delta * 1.18)
				if charge_val >= 1.0 and not charge_notified:
					charge_notified = true
					SfxManager.play_charge_ready()
					_spawn_vfx("collect-burst", player.position, 0.95)
					_spawn_floating_text("⚡ 100% CHARGE MAX!", player.position + Vector2(-55, -62), Color(1.0, 0.95, 0.25))
				_update_charge_ui()
		elif is_charging:
			if charge_val >= 0.92:
				_do_charged_whirlwind()
				attack_cd = 0.45 * (0.7 if "hermes" in active_boons else 1.0)
			else:
				_do_attack()
				attack_cd = 0.30 * (0.7 if "hermes" in active_boons else 1.0)
			is_charging = false
			charge_val = 0.0
			_update_charge_ui()

		if Input.is_key_pressed(KEY_E):
			_try_capture()

		if arena.step_traps(delta, player.position) and dash_timer <= 0.0:
			_take_player_damage(8)
	else:
		is_charging = false
		charge_val = 0.0
		_update_charge_ui()
		for d in chamber_doors:
			if player.position.distance_to(d["pos"]) < 52.0:
				var rk: String = d["reward"]
				if rk == "shop":
					_bank_run_loot()
					EventBus.scene_requested.emit("shop")
				else:
					_start_floor(current_floor + 1, rk)
				return

	# Step Seiken 3 Party Companions!
	for comp in companions:
		if not is_instance_valid(comp):
			continue
		var cres: Dictionary = comp.step_companion(delta, player.position, enemies)
		if int(cres["heal_hero"]) > 0 and hp < max_hp:
			hp = min(max_hp, hp + int(cres["heal_hero"]))
			_spawn_floating_text("☀️+%d" % int(cres["heal_hero"]), player.position + Vector2(18, -48), Color(0.45, 1.0, 0.72))
		var hit_e = cres["hit_enemy"]
		if hit_e != null and is_instance_valid(hit_e):
			var cdmg := int(cres["dmg"])
			hit_e.take_damage(cdmg, comp.position)
			_spawn_vfx("double-slash", hit_e.position, 0.75)
			_spawn_floating_text("-%d" % cdmg, hit_e.position + Vector2(12, -28), Color(0.65, 0.9, 1.0))

	# Update Cast circles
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

	_update_hud()

func _update_charge_ui() -> void:
	var show := is_charging and charge_val > 0.12
	charge_bar_bg.visible = show
	charge_bar_fill.visible = show
	charge_pct_label.visible = show
	if show:
		charge_bar_fill.size.x = 64.0 * charge_val
		charge_bar_fill.color = Color(1.0, 0.95, 0.25) if charge_val >= 0.92 else Color(0.35, 0.85, 1.0)
		charge_pct_label.text = "MAX!" if charge_val >= 0.92 else "%d%%" % int(charge_val * 100.0)

func _place_cast_circle() -> void:
	SfxManager.play_capture()
	var cast_pos: Vector2 = arena.clamp_inside_diamond(player.position + aim_dir * 85.0)
	var radius := 155.0 if "apollo" in active_boons else 115.0
	var vfx_sc := 1.8 if "apollo" in active_boons else 1.35
	var vfx := _spawn_vfx("rune-circle", cast_pos, vfx_sc)
	vfx.z_index = -1
	active_casts.append({"pos": cast_pos, "radius": radius, "vfx": vfx, "life": 6.0})
	_spawn_floating_text("✨ 마법진 설치!", cast_pos + Vector2(-45, -35), Color(0.75, 0.55, 1.0))

func _get_effective_atk() -> int:
	var atk := float(GameState.hero_atk)
	if "demeter" in active_boons:
		atk *= 1.25
	if rage_timer > 0.0:
		atk *= 1.6
	return int(atk)

func _do_attack() -> void:
	SfxManager.play_slash()
	player_anim.play_attack(aim_dir)
	player.position = arena.clamp_inside_diamond(player.position + aim_dir * 16.0)
	var slash_pos := player.position + Vector2(0, -32) + aim_dir * 64.0
	var vfx := _spawn_vfx("double-slash", slash_pos, 1.35)
	vfx.rotation = aim_dir.angle()
	_resolve_slash_hits(slash_pos, 115.0, _get_effective_atk(), false)

func _do_charged_whirlwind() -> void:
	SfxManager.play_jackpot()
	player_anim.play_attack(aim_dir)
	# 360-degree Seiken Densetsu 2 Whirlwind Slash!
	for ang in [0.0, PI * 0.5, PI, PI * 1.5]:
		var sv := _spawn_vfx("double-slash", player.position + Vector2(cos(ang), sin(ang)) * 45.0, 1.65)
		sv.rotation = ang
	_spawn_vfx("frost-nova" if GameState.hero_class == "light" else "big-explosion", player.position, 1.35)
	var dmg := int(_get_effective_atk() * 2.4)
	_spawn_floating_text("⚔️ 성검 100% 회전베기! (%d)" % dmg, player.position + Vector2(-80, -70), Color(1.0, 0.92, 0.25))
	var hits := _resolve_slash_hits(player.position, 175.0, dmg, true)
	if hits and GameState.hero_class == "dark":
		hp = min(max_hp, hp + 12)
		_spawn_floating_text("🌙 흡혈 +12", player.position + Vector2(20, -50), Color(0.85, 0.4, 1.0))
	hitstop_timer = 0.075
	shake_timer = 0.20

func _resolve_slash_hits(hit_pos: Vector2, radius: float, base_dmg: int, is_charge: bool) -> bool:
	var hit_any := false
	for e in enemies.duplicate():
		if not is_instance_valid(e):
			continue
		if e.position.distance_to(hit_pos) <= (radius + (20.0 if e.is_boss else 0.0)):
			var dmg := base_dmg + randi_range(-3, 6)
			if GameState.hero_class == "dark" and randf() < 0.22:
				dmg = int(dmg * 1.5)
			e.take_damage(dmg, player.position)
			_spawn_floating_text("-%d" % dmg, e.position + Vector2(0, -35), Color(1.0, 0.85, 0.2))
			hit_any = true

	# Breakable urns & Shiren Mystery Pots!
	for u in arena.hit_urns(hit_pos, radius * 0.9):
		var u_pos: Vector2 = u["pos"]
		_spawn_vfx("collect-burst", u_pos, 0.95)
		if u.get("mystery", false):
			run_pots += 1
			SfxManager.play_jackpot()
			_spawn_floating_text("🏺 미확인 항아리 획득!", u_pos + Vector2(-58, -30), Color(0.95, 0.65, 1.0))
		else:
			SfxManager.play_coin()
			run_gold += 15
			_spawn_floating_text("+15G (항아리)", u_pos + Vector2(-35, -25), Color(1.0, 0.9, 0.4))

	for i in range(active_casts.size() - 1, -1, -1):
		var c: Dictionary = active_casts[i]
		if hit_pos.distance_to(c["pos"]) <= c["radius"] + (95.0 if is_charge else 55.0):
			_trigger_omega_explosion(c["pos"], c["radius"])
			if is_instance_valid(c["vfx"]):
				c["vfx"].queue_free()
			active_casts.remove_at(i)
			hit_any = true

	if hit_any and not is_charge:
		SfxManager.play_hit()
		hitstop_timer = 0.045
		shake_timer = 0.12
	return hit_any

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
	var dmg := int(_get_effective_atk() * mult)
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
	if e.is_boss or randf() < 0.16:
		run_pots += 1
		_spawn_floating_text("+%dG  🏺미확인 항아리!" % e.gold_reward, e.position + Vector2(-50, -35), Color(0.95, 0.72, 1.0))
	else:
		_spawn_floating_text("+%dG  재료획득!" % e.gold_reward, e.position + Vector2(-30, -30), Color(0.5, 1.0, 0.5))
	enemies.erase(e)
	e.queue_free()
	_check_floor_clear()

func _check_floor_clear() -> void:
	if not enemies.is_empty() or floor_cleared:
		return
	floor_cleared = true

	if current_room_reward == "material":
		GameState.add_material("iron_ore", 3)
		GameState.add_material("bone_shard", 2)
		_spawn_floating_text("⚒️ 보상: 철광석×3, 뼈×2!", player.position + Vector2(-80, -65), Color(0.6, 0.9, 1.0))
	elif current_room_reward == "gold":
		run_gold += 120
		_spawn_floating_text("💰 보상: +120G!", player.position + Vector2(-50, -65), Color(1.0, 0.9, 0.3))
	elif current_room_reward == "pot":
		run_pots += 1
		_spawn_floating_text("🏺 보상: 미확인 항아리 +1!", player.position + Vector2(-70, -65), Color(0.95, 0.7, 1.0))

	if current_floor >= MAX_FLOOR:
		victory_overlay.visible = true
		victory_summary.text = "획득 골드: +%dG | 미확인 항아리: %d개 | 포획 몬스터: %d마리" % [run_gold, run_pots, GameState.captured_monsters.size()]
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
	var door_specs := [
		{"pos": Vector2(340, 175), "reward": "boon", "title": "☀️ 축복의 문"},
		{"pos": Vector2(640, 175), "reward": "pot" if current_floor == 1 else "material", "title": ("🏺 시렌 항아리 문" if current_floor == 1 else "⚒️ 재료의 문")},
		{"pos": Vector2(940, 175), "reward": "shop" if current_floor >= 2 else "gold", "title": ("🏪 상점 안전귀환 문" if current_floor >= 2 else "💰 황금의 문")},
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
	var final_dmg: int = maxi(1, amount - (2 if GameState.hero_class == "light" else 0))
	hp = max(0, hp - final_dmg)
	_update_hud()
	_spawn_floating_text("-%d" % final_dmg, player.position + Vector2(0, -40), Color(1.0, 0.25, 0.25))
	shake_timer = 0.1
	if hp <= 0:
		var kept_gold := int(run_gold * 0.5)
		GameState.add_gold(kept_gold)
		EventBus.log_message.emit("💀 쓰러져 긴급 귀환! (골드 +%dG만 보존, 미확인 항아리 %d개 분실)" % [kept_gold, run_pots])
		run_gold = 0
		run_pots = 0
		EventBus.scene_requested.emit("shop")

func _update_hud() -> void:
	var rage_str := " 🔥광폭!" if rage_timer > 0.0 else ""
	hp_label.text = "❤️ HP: %d/%d | ⚔️ ATK: %d%s | 💰+%dG | 🏺%d" % [hp, max_hp, _get_effective_atk(), rage_str, run_gold, run_pots]
	var q_txt := "준비" if cast_cd <= 0.0 else "%.1fs" % cast_cd
	var d_txt := "준비" if dash_cd <= 0.0 else "%.1fs" % dash_cd
	skill_label.text = "[Q]마법진(%s) | [Shift]대시(%s) | [Tab]링커맨드 | 파티:%d/2" % [q_txt, d_txt, companions.size()]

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
	tw.tween_property(lbl, "position:y", pos.y - 28.0, 0.6)
	tw.parallel().tween_property(lbl, "modulate:a", 0.0, 0.6)
	tw.tween_callback(lbl.queue_free)
