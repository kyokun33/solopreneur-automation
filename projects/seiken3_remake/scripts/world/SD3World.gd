extends Node2D
class_name SD3World

## Seiken Densetsu 3 HD 16-bit Open-World Action RPG (5760x3840 2x Continent!)
## - Pick 1 of 3 Heroes (Swordsman / Brawler / Mage) with 16-bit Sprite Sheets
## - 5 Distinct Skills per Hero:
##   [Space/LMB] Basic | [Q] Ranged | [Shift] Dash Skill | [E/RMB] AoE Skill | [R] Ultimate!
## - [F] Interact (Mana Statue / Inn / Shop / Chest Roulette) | [Tab] Ring Command

const Loader := preload("res://scripts/core/AssetLoader.gd")
const PixelFxScript := preload("res://scripts/core/PixelFxPlayer.gd")
const HeroAnimScript := preload("res://scripts/entities/HeroAnimator.gd")
const HeroDBScript := preload("res://scripts/data/HeroDB.gd")
const EnemyScript := preload("res://scripts/entities/SD3Enemy.gd")
const OpenWorldScript := preload("res://scripts/world/OpenWorldMap.gd")
const RingUIScript := preload("res://scripts/ui/SD3RingUI.gd")
const RouletteScript := preload("res://scripts/ui/RouletteOverlay.gd")
const TownServicesScript := preload("res://scripts/ui/TownServicesOverlay.gd")

const MOVE_SPEED := 280.0
const DUNGEON_SIZE := Vector2(1280.0, 720.0)

var ground_layer: Node2D
var aoe_layer: Node2D
var entities: Node2D
var camera: Camera2D
var ow_map: Node2D
var dungeon_bg: Sprite2D

var night_tint: ColorRect
var ring_ui: Node2D
var roulette_ui: PanelContainer
var services_ui: PanelContainer
var ui_layer: CanvasLayer
var region_lbl: Label
var minimap_ctrl: Control

var hero_node: Node2D
var hero_anim: AnimatedSprite2D
var hero_tag: Label

var enemies: Array = []
var projectiles: Array[Dictionary] = []
var aoe_telegraphs: Array[Dictionary] = []
var chests: Array[Dictionary] = []
var dungeon_doors: Array[Dictionary] = []
var interactables: Array[Dictionary] = []
var world_spots: Dictionary = {}

var world_bounds: Vector2 = Vector2(5760.0, 3840.0)
var in_dungeon: bool = false
var last_overworld_pos: Vector2 = Vector2(864, 950)
var current_region_name: String = "🏘️ 마나의 성도 마을"

var aim_dir: Vector2 = Vector2.DOWN
var attack_cd: float = 0.0
var dash_timer: float = 0.0
var dash_vec: Vector2 = Vector2.ZERO
var hitstop_timer: float = 0.0
var shake_timer: float = 0.0
var paused_ui: bool = false

func _ready() -> void:
	ground_layer = Node2D.new()
	add_child(ground_layer)

	aoe_layer = Node2D.new()
	aoe_layer.draw.connect(_draw_aoes)
	add_child(aoe_layer)

	entities = Node2D.new()
	entities.y_sort_enabled = true
	add_child(entities)

	camera = Camera2D.new()
	camera.enabled = true
	camera.position = Vector2(864, 950)
	add_child(camera)

	ui_layer = CanvasLayer.new()
	ui_layer.layer = 8
	add_child(ui_layer)

	night_tint = ColorRect.new()
	night_tint.set_anchors_preset(Control.PRESET_FULL_RECT)
	night_tint.mouse_filter = Control.MOUSE_FILTER_IGNORE
	night_tint.color = Color(0.06, 0.08, 0.24, 0.0)
	ui_layer.add_child(night_tint)

	var reg_panel := PanelContainer.new()
	reg_panel.offset_left = 16.0
	reg_panel.offset_top = 56.0
	reg_panel.offset_right = 370.0
	reg_panel.offset_bottom = 92.0
	ui_layer.add_child(reg_panel)
	region_lbl = Label.new()
	region_lbl.text = "  🏘️ 마나의 성도 마을 (5760×3840 오픈월드)"
	region_lbl.add_theme_color_override("font_color", Color(1.0, 0.94, 0.45))
	reg_panel.add_child(region_lbl)

	var map_panel := PanelContainer.new()
	map_panel.offset_left = 1070.0
	map_panel.offset_top = 56.0
	map_panel.offset_right = 1264.0
	map_panel.offset_bottom = 186.0
	ui_layer.add_child(map_panel)
	minimap_ctrl = Control.new()
	minimap_ctrl.custom_minimum_size = Vector2(180, 120)
	minimap_ctrl.draw.connect(_draw_minimap)
	map_panel.add_child(minimap_ctrl)

	ring_ui = Node2D.new()
	ring_ui.set_script(RingUIScript)
	ring_ui.command_selected.connect(_on_ring_command)
	ring_ui.closed.connect(func(): paused_ui = false)
	add_child(ring_ui)

	roulette_ui = PanelContainer.new()
	roulette_ui.set_script(RouletteScript)
	roulette_ui.finished.connect(_on_roulette_finished)
	ui_layer.add_child(roulette_ui)

	services_ui = PanelContainer.new()
	services_ui.set_script(TownServicesScript)
	services_ui.closed.connect(func(): paused_ui = false)
	ui_layer.add_child(services_ui)

	SD3State.zone_requested.connect(_on_zone_requested)
	rebuild_party_nodes()
	load_overworld(Vector2.ZERO)

func rebuild_party_nodes() -> void:
	if is_instance_valid(hero_node):
		hero_node.queue_free()
	var h: Dictionary = SD3State.get_active_hero()
	hero_node = Node2D.new()
	hero_node.position = Vector2(864, 950)
	entities.add_child(hero_node)

	var sh := ColorRect.new()
	sh.size = Vector2(46, 12)
	sh.position = Vector2(-23, -5)
	sh.color = Color(0, 0, 0, 0.40)
	hero_node.add_child(sh)

	hero_anim = AnimatedSprite2D.new()
	hero_anim.set_script(HeroAnimScript)
	hero_anim.setup(str(h["id"]))
	hero_node.add_child(hero_anim)

	hero_tag = Label.new()
	hero_tag.text = str(h["name"])
	hero_tag.position = Vector2(-34, -92)
	hero_tag.add_theme_color_override("font_color", Color(1.0, 0.95, 0.35))
	hero_node.add_child(hero_tag)

func _clear_world_objects() -> void:
	for c in ground_layer.get_children():
		c.queue_free()
	ow_map = null
	dungeon_bg = null
	for c in entities.get_children():
		if c != hero_node:
			c.queue_free()
	enemies.clear()
	projectiles.clear()
	aoe_telegraphs.clear()
	chests.clear()
	dungeon_doors.clear()
	interactables.clear()

func load_overworld(spawn_pos: Vector2) -> void:
	_clear_world_objects()
	in_dungeon = false
	SD3State.current_zone = "overworld"

	ow_map = Node2D.new()
	ow_map.set_script(OpenWorldScript)
	ground_layer.add_child(ow_map)
	world_spots = ow_map.build_overworld(entities)
	world_bounds = world_spots["world_size"]

	camera.limit_left = 0
	camera.limit_top = 0
	camera.limit_right = int(world_bounds.x)
	camera.limit_bottom = int(world_bounds.y)

	_add_interactable("statue", "🗽 황금 여신상 [F]", world_spots["statue_pos"] + Vector2(0, 28), Color(1.0, 0.94, 0.42))
	_add_interactable("statue", "🗽 숲의 여신상 [F]", world_spots["field_statue_pos"] + Vector2(0, 28), Color(1.0, 0.94, 0.42))
	_add_interactable("inn", "🛏️ 여관/화분 [F]", world_spots["inn_pos"], Color(0.55, 1.0, 0.72))
	_add_interactable("shop", "🏪 도구 상점 [F]", world_spots["shop_pos"], Color(0.65, 0.90, 1.0))

	_add_dungeon_door("cave", "💧 [던전] 폭포 동굴\n(입장!)", world_spots["cave_door_pos"], Color(0.45, 0.88, 1.0))
	_add_dungeon_door("boss", "🔥 [보스] 신수의 성전\n(풀메탈 해거!)", world_spots["boss_door_pos"], Color(1.0, 0.45, 0.45))

	# 20 Wild Monsters across the 5760x3840 2x Continent!
	var spawns := [
		["slime", Vector2(2200, 820), 1], ["slime", Vector2(2580, 960), 1], ["bat", Vector2(2920, 740), 1],
		["slime", Vector2(3350, 920), 1], ["goblin", Vector2(3680, 1180), 2], ["bat", Vector2(4200, 840), 2],
		["goblin", Vector2(4620, 940), 2], ["slime", Vector2(960, 1850), 1], ["slime", Vector2(1280, 2240), 1],
		["bat", Vector2(1520, 2580), 1], ["slime", Vector2(2240, 2760), 2], ["goblin", Vector2(2880, 2860), 2],
		["bat", Vector2(3420, 2680), 2], ["goblin", Vector2(3960, 2860), 2], ["goblin", Vector2(4480, 2740), 3],
		["bat", Vector2(4860, 2520), 3], ["goblin", Vector2(4780, 1860), 3], ["slime", Vector2(2860, 1680), 2],
	]
	for sp in spawns:
		var kind: String = "flying-skull" if sp[0] == "goblin" else str(sp[0])
		_spawn_enemy(kind, sp[1], int(sp[2]), false)

	_spawn_chest(Vector2(2460, 1340))
	_spawn_chest(Vector2(1180, 2940))
	_spawn_chest(Vector2(4360, 1460))
	_spawn_chest(Vector2(4260, 3220))

	var target_spawn: Vector2 = spawn_pos if spawn_pos != Vector2.ZERO else world_spots["town_spawn"]
	hero_node.position = ow_map.resolve_collision(target_spawn)
	camera.position = hero_node.position
	SD3State.log_message.emit("🗺️ [5760×3840 오픈월드] Space:평타 | Q:원거리 | Shift:대쉬기술 | E/우클릭:광역 | R:필살기 | F:여신상·상자 | Tab:링커맨드")
	SD3State.state_changed.emit()

func load_dungeon(dungeon_id: String) -> void:
	if not in_dungeon:
		last_overworld_pos = hero_node.position + Vector2(0, 80)
	_clear_world_objects()
	in_dungeon = true
	SD3State.current_zone = dungeon_id
	world_bounds = DUNGEON_SIZE
	camera.limit_left = 0
	camera.limit_top = 0
	camera.limit_right = 1280
	camera.limit_bottom = 720

	dungeon_bg = Sprite2D.new()
	dungeon_bg.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	dungeon_bg.position = Vector2(640, 360)
	ground_layer.add_child(dungeon_bg)

	if dungeon_id == "cave":
		dungeon_bg.texture = Loader.load_tex("res://assets/bg/sd3_cave_bg.png")
		_add_interactable("statue", "🗽 동굴 여신상 [F]", Vector2(230, 430), Color(1.0, 0.92, 0.35))
		_spawn_enemy("flying-skull", Vector2(520, 390), 2, false)
		_spawn_enemy("flying-skull", Vector2(760, 390), 2, false)
		_spawn_enemy("bat", Vector2(640, 440), 2, false)
		_spawn_chest(Vector2(980, 440))
		_add_dungeon_door("overworld", "🚪 오픈월드 복귀", Vector2(600, 610), Color(0.55, 1.0, 0.72))
		_add_dungeon_door("boss", "🔥 심층 신수 보스전!", Vector2(890, 275), Color(1.0, 0.45, 0.45))
		hero_node.position = Vector2(600, 520)
		region_lbl.text = "  💧 [던전] 폭포 동굴 내부"
	elif dungeon_id == "boss":
		dungeon_bg.texture = Loader.load_tex("res://assets/bg/sd3_boss_bg.png")
		_spawn_enemy("flying-skull", Vector2(640, 290), 3, true)
		_spawn_enemy("bat", Vector2(440, 360), 2, false)
		_spawn_enemy("bat", Vector2(840, 360), 2, false)
		_add_dungeon_door("overworld", "🚪 오픈월드 복귀", Vector2(640, 615), Color(0.55, 1.0, 0.72))
		hero_node.position = Vector2(640, 520)
		region_lbl.text = "  🔥 [보스 던전] 신수의 성전"
	camera.position = hero_node.position
	SD3State.state_changed.emit()

func _on_zone_requested(zone_id: String) -> void:
	if world_spots.is_empty():
		return
	var dest: Vector2 = world_spots["town_spawn"]
	if zone_id == "forest":
		dest = Vector2(2260, 820)
	elif zone_id == "cave":
		dest = world_spots["cave_door_pos"] + Vector2(-90, 40)
	elif zone_id == "boss":
		dest = world_spots["boss_door_pos"] + Vector2(-110, 0)
	if in_dungeon:
		load_overworld(dest)
	else:
		hero_node.position = ow_map.resolve_collision(dest)
		camera.position = hero_node.position

func _add_interactable(kind: String, title: String, pos: Vector2, col: Color) -> void:
	var n := Node2D.new()
	n.position = pos
	entities.add_child(n)
	var lbl := Label.new()
	lbl.text = title
	lbl.position = Vector2(-58, -16)
	lbl.add_theme_color_override("font_color", col)
	n.add_child(lbl)
	interactables.append({"kind": kind, "pos": pos, "node": n})

func _add_dungeon_door(target_id: String, title: String, pos: Vector2, col: Color) -> void:
	var n := Node2D.new()
	n.position = pos
	entities.add_child(n)
	var pfx := AnimatedSprite2D.new()
	pfx.set_script(PixelFxScript)
	pfx.set("fx_name", "portal")
	pfx.scale = Vector2(1.45, 1.45)
	n.add_child(pfx)
	var lbl := Label.new()
	lbl.text = title
	lbl.position = Vector2(-78, -74)
	lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	lbl.add_theme_color_override("font_color", col)
	n.add_child(lbl)
	dungeon_doors.append({"target": target_id, "pos": pos, "node": n})

func _spawn_enemy(kind: String, pos: Vector2, tier: int, is_boss: bool) -> void:
	var e := EnemyScript.new()
	e.setup(kind, tier, is_boss)
	e.position = ow_map.resolve_collision(pos) if (not in_dungeon and ow_map) else pos
	e.died.connect(_on_enemy_died)
	e.fire_projectile.connect(func(orig: Vector2, vel: Vector2, col: Color, dmg: int):
		_spawn_projectile(orig, vel, col, dmg, false, false)
	)
	e.spawn_aoe_telegraph.connect(func(apos: Vector2, rad: float, dmg: int):
		aoe_telegraphs.append({"pos": apos, "radius": rad, "dmg": dmg, "timer": 0.9, "max_t": 0.9})
	)
	entities.add_child(e)
	enemies.append(e)

func _spawn_projectile(orig: Vector2, vel: Vector2, col: Color, dmg: int, from_hero: bool, piercing: bool) -> void:
	var orb := ColorRect.new()
	orb.size = Vector2(18, 18) if from_hero else Vector2(16, 16)
	orb.position = orig - orb.size * 0.5
	orb.color = col
	entities.add_child(orb)
	projectiles.append({
		"node": orb, "pos": orig, "vel": vel, "dmg": dmg,
		"from_hero": from_hero, "piercing": piercing, "life": 2.2
	})

func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventKey and event.pressed and not event.echo:
		if services_ui.visible:
			if event.keycode == KEY_ESCAPE:
				services_ui.visible = false
				paused_ui = false
			return
		if roulette_ui.visible:
			return
		if event.keycode == KEY_TAB:
			if ring_ui.is_open:
				ring_ui.close_ring()
			else:
				paused_ui = true
				ring_ui.open_at(hero_node.position)
			get_viewport().set_input_as_handled()
			return
		if ring_ui.is_open:
			if event.keycode == KEY_A or event.keycode == KEY_LEFT:
				ring_ui.rotate_selection(-1)
			elif event.keycode == KEY_D or event.keycode == KEY_RIGHT:
				ring_ui.rotate_selection(1)
			elif event.keycode == KEY_SPACE or event.keycode == KEY_ENTER:
				ring_ui.confirm_selection()
			elif event.keycode == KEY_ESCAPE:
				ring_ui.close_ring()
			get_viewport().set_input_as_handled()
			return
		# 5 Distinct Skills + Interact!
		if event.keycode == KEY_Q:
			_skill_ranged()
		elif event.keycode == KEY_SHIFT:
			_skill_dash()
		elif event.keycode == KEY_E:
			_skill_aoe()
		elif event.keycode == KEY_R:
			_skill_ultimate()
		elif event.keycode == KEY_F:
			_try_interact()

func _try_interact() -> void:
	var ppos := hero_node.position
	for i in range(chests.size() - 1, -1, -1):
		if ppos.distance_to(chests[i]["pos"]) < 80.0:
			if is_instance_valid(chests[i]["node"]):
				chests[i]["node"].queue_free()
			chests.remove_at(i)
			paused_ui = true
			roulette_ui.open_roulette()
			return
	for inter in interactables:
		if ppos.distance_to(inter["pos"]) < 105.0:
			paused_ui = true
			services_ui.open_mode(str(inter["kind"]))
			return

func _on_roulette_finished(success: bool, reward_text: String) -> void:
	paused_ui = false
	if not success:
		_damage_hero(18)
	SD3State.log_message.emit(reward_text)
	_spawn_floating_text(reward_text, hero_node.position + Vector2(-95, -75), Color(1.0, 0.92, 0.35))

func _on_ring_command(cmd_id: String) -> void:
	paused_ui = false
	var h: Dictionary = SD3State.get_active_hero()
	var ppos := hero_node.position
	match cmd_id:
		"candy":
			if int(SD3State.inventory.get("candy", 0)) > 0:
				SD3State.inventory["candy"] -= 1
				h["hp"] = mini(int(h["max_hp"]), int(h["hp"]) + 60)
				SfxManager.play_levelup()
				_spawn_floating_text("🍬 HP +60!", ppos + Vector2(-35, -55), Color(0.45, 1.0, 0.6))
		"chocolate":
			if int(SD3State.inventory.get("chocolate", 0)) > 0:
				SD3State.inventory["chocolate"] -= 1
				h["hp"] = mini(int(h["max_hp"]), int(h["hp"]) + 160)
				SfxManager.play_levelup()
				_spawn_floating_text("🍫 HP +160!", ppos + Vector2(-40, -55), Color(0.45, 1.0, 0.6))
		"walnut":
			if int(SD3State.inventory.get("walnut", 0)) > 0:
				SD3State.inventory["walnut"] -= 1
				h["mp"] = mini(int(h["max_mp"]), int(h["mp"]) + 40)
				SfxManager.play_capture()
				_spawn_floating_text("🌰 MP +40!", ppos + Vector2(-35, -55), Color(0.45, 0.85, 1.0))
		"cup_of_wishes":
			if int(SD3State.inventory.get("cup_of_wishes", 0)) > 0:
				SD3State.inventory["cup_of_wishes"] -= 1
				h["hp"] = int(h["max_hp"])
				h["mp"] = int(h["max_mp"])
				SfxManager.play_jackpot()
				_spawn_floating_text("🏆 HP/MP 100% 완전회복!", ppos + Vector2(-65, -60), Color(1.0, 0.92, 0.35))
		"magic":
			_skill_aoe()
	SD3State.state_changed.emit()

# === 5 DISTINCT SKILLS PER HERO ===
# 1) BASIC ATTACK [Space / LMB]
func _skill_basic() -> void:
	SfxManager.play_slash()
	hero_anim.play_attack(aim_dir)
	var h: Dictionary = SD3State.get_active_hero()
	var hid := str(h["id"])
	var atk := SD3State.get_hero_atk(h)
	var ppos := hero_node.position

	if hid == "angela":
		_spawn_projectile(ppos + Vector2(0, -24), aim_dir * 400.0, Color(0.85, 0.42, 1.0), SD3State.get_hero_mag(h), true, false)
		h["special_gauge"] = minf(SD3State.get_max_gauge(h), float(h["special_gauge"]) + 14.0)
		SD3State.state_changed.emit()
		return

	var slash_pos := ppos + Vector2(0, -24) + aim_dir * 58.0
	var vfx := _spawn_vfx("double-slash", slash_pos, 1.25 if hid == "duran" else 1.05)
	vfx.rotation = aim_dir.angle()
	var hit_any := false
	for e in enemies.duplicate():
		if is_instance_valid(e) and e.position.distance_to(slash_pos) <= (125.0 if e.is_boss else 98.0):
			var dmg := atk + randi_range(-2, 5)
			e.take_damage(dmg, ppos)
			_spawn_floating_text("-%d" % dmg, e.position + Vector2(0, -40), Color(1.0, 0.88, 0.28))
			hit_any = true
	if hit_any:
		h["special_gauge"] = minf(SD3State.get_max_gauge(h), float(h["special_gauge"]) + 20.0)
		SfxManager.play_hit()
		hitstop_timer = 0.04
		shake_timer = 0.08
		SD3State.state_changed.emit()

# 2) RANGED SKILL [Q]
func _skill_ranged() -> void:
	if SD3State.cd_ranged > 0.0:
		return
	var h: Dictionary = SD3State.get_active_hero()
	var hid := str(h["id"])
	var ppos := hero_node.position
	hero_anim.play_attack(aim_dir)
	SD3State.cd_ranged = 2.2
	if hid == "duran":
		SfxManager.play_slash()
		_spawn_projectile(ppos + Vector2(0, -24), aim_dir * 440.0, Color(1.0, 0.92, 0.30), int(SD3State.get_hero_atk(h) * 1.65), true, true)
		_spawn_floating_text("⚔️ 황금 검기파!", ppos + Vector2(-45, -70), Color(1.0, 0.92, 0.32))
	elif hid == "kevin":
		SfxManager.play_capture()
		_spawn_projectile(ppos + Vector2(0, -24), aim_dir * 480.0, Color(1.0, 0.52, 0.18), int(SD3State.get_hero_atk(h) * 1.7), true, false)
		_spawn_floating_text("🥊 기공파!!", ppos + Vector2(-40, -70), Color(1.0, 0.62, 0.22))
	else:
		SfxManager.play_jackpot()
		for ang in [-0.22, 0.0, 0.22]:
			_spawn_projectile(ppos + Vector2(0, -24), aim_dir.rotated(ang) * 390.0, Color(1.0, 0.38, 0.18), int(SD3State.get_hero_mag(h) * 1.35), true, false)
		_spawn_floating_text("🔥 3연발 파이어볼!", ppos + Vector2(-55, -70), Color(1.0, 0.55, 0.25))
	h["special_gauge"] = minf(SD3State.get_max_gauge(h), float(h["special_gauge"]) + 15.0)
	SD3State.state_changed.emit()

# 3) DASH SKILL [Shift]
func _skill_dash() -> void:
	if SD3State.cd_dash > 0.0:
		return
	var h: Dictionary = SD3State.get_active_hero()
	var hid := str(h["id"])
	var ppos := hero_node.position
	SD3State.cd_dash = 2.0
	hero_anim.play_attack(aim_dir)
	if hid == "angela":
		# Arcane Blink Teleport + Frost Explosion at origin!
		_spawn_vfx("frost-nova", ppos, 1.25)
		SfxManager.play_capture()
		var blink_dest := ppos + aim_dir * 195.0
		hero_node.position = ow_map.resolve_collision(blink_dest) if (not in_dungeon and ow_map) else Vector2(clampf(blink_dest.x, 90, 1190), clampf(blink_dest.y, 170, 630))
		_spawn_vfx("collect-burst", hero_node.position, 1.0)
		_spawn_floating_text("✨ 블링크 텔레포트!", hero_node.position + Vector2(-60, -70), Color(0.65, 0.85, 1.0))
		for e in enemies.duplicate():
			if is_instance_valid(e) and e.position.distance_to(ppos) < 120.0:
				e.take_damage(int(SD3State.get_hero_mag(h) * 1.2), ppos)
				e.apply_slow(3.0)
	else:
		# Duran Dash Slash / Kevin Tiger Charge!
		dash_timer = 0.18
		dash_vec = aim_dir
		SfxManager.play_slash()
		var fx := "double-slash" if hid == "duran" else "small-explosion"
		_spawn_vfx(fx, ppos + aim_dir * 75.0, 1.45)
		var title := "⚔️ 질풍 일섬!" if hid == "duran" else "🥊 호랑이 돌진권!"
		_spawn_floating_text(title, ppos + Vector2(-50, -70), Color(0.55, 0.95, 1.0))
		var dmg := int(SD3State.get_hero_atk(h) * 1.55)
		for e in enemies.duplicate():
			if is_instance_valid(e) and e.position.distance_to(ppos + aim_dir * 75.0) < 125.0:
				e.take_damage(dmg, ppos)
				_spawn_floating_text("-%d" % dmg, e.position + Vector2(0, -40), Color(0.55, 0.95, 1.0))
	h["special_gauge"] = minf(SD3State.get_max_gauge(h), float(h["special_gauge"]) + 15.0)
	SD3State.state_changed.emit()

# 4) AOE SKILL [E / RMB]
func _skill_aoe() -> void:
	if SD3State.cd_aoe > 0.0:
		return
	var h: Dictionary = SD3State.get_active_hero()
	var hid := str(h["id"])
	var ppos := hero_node.position
	SD3State.cd_aoe = 4.2
	hero_anim.play_attack(aim_dir)
	SfxManager.play_levelup()
	shake_timer = 0.16
	var rad := 190.0
	var dmg := int((SD3State.get_hero_mag(h) if hid == "angela" else SD3State.get_hero_atk(h)) * 2.1)
	if hid == "duran":
		for ang in [0.0, PI * 0.5, PI, PI * 1.5]:
			var sv := _spawn_vfx("double-slash", ppos + Vector2(cos(ang), sin(ang)) * 55.0, 1.6)
			sv.rotation = ang
		_spawn_floating_text("⚔️ 360° 회전 검무!", ppos + Vector2(-60, -74), Color(1.0, 0.92, 0.32))
	elif hid == "kevin":
		_spawn_vfx("big-explosion", ppos, 1.55)
		_spawn_floating_text("🥊 대지 분쇄 강타!!", ppos + Vector2(-65, -74), Color(1.0, 0.52, 0.22))
	else:
		_spawn_vfx("frost-nova", ppos, 1.85)
		_spawn_floating_text("❄️ 블리자드 노바!!", ppos + Vector2(-60, -74), Color(0.55, 0.92, 1.0))
	for e in enemies.duplicate():
		if is_instance_valid(e) and e.position.distance_to(ppos) <= rad:
			e.take_damage(dmg, ppos)
			if hid == "angela":
				e.apply_slow(4.0)
			_spawn_floating_text("-%d" % dmg, e.position + Vector2(0, -42), Color(1.0, 0.85, 0.32))
	h["special_gauge"] = minf(SD3State.get_max_gauge(h), float(h["special_gauge"]) + 22.0)
	SD3State.state_changed.emit()

# 5) ULTIMATE SKILL [R] (Requires 100% Special Gauge!)
func _skill_ultimate() -> void:
	var h: Dictionary = SD3State.get_active_hero()
	var g := float(h.get("special_gauge", 0.0))
	if g < 100.0:
		_spawn_floating_text("⚡ 필살기 게이지 부족 (%d/100)" % int(g), hero_node.position + Vector2(-75, -70), Color(0.85, 0.85, 0.92))
		return
	h["special_gauge"] = 0.0
	var hid := str(h["id"])
	var ppos := hero_node.position
	var dmg := int((SD3State.get_hero_mag(h) if hid == "angela" else SD3State.get_hero_atk(h)) * 4.2)
	hero_anim.play_attack(aim_dir)
	SfxManager.play_jackpot()
	hitstop_timer = 0.09
	shake_timer = 0.28
	if hid == "duran":
		_spawn_vfx("big-explosion", ppos + aim_dir * 60.0, 2.0)
		_spawn_vfx("rune-circle", ppos, 2.0)
		_spawn_floating_text("⚡ [필살기] 성검 십자 대폭발!! (%d)" % dmg, ppos + Vector2(-110, -84), Color(1.0, 0.94, 0.30))
	elif hid == "kevin":
		for off in [Vector2(-70, 0), Vector2(70, 0), Vector2(0, -70), Vector2(0, 70)]:
			_spawn_vfx("big-explosion", ppos + off, 1.45)
		_spawn_floating_text("⚡ [필살기] 청룡 백열 난무!! (%d)" % dmg, ppos + Vector2(-110, -84), Color(1.0, 0.45, 0.25))
	else:
		for off in [Vector2(-90, -50), Vector2(90, -50), Vector2(0, 60), Vector2(0, -90)]:
			_spawn_vfx("big-explosion", ppos + aim_dir * 80.0 + off, 1.65)
		_spawn_vfx("frost-nova", ppos, 2.1)
		_spawn_floating_text("⚡ [필살기] 에인션트 메테오!! (%d)" % dmg, ppos + Vector2(-110, -84), Color(0.88, 0.55, 1.0))
	for e in enemies.duplicate():
		if is_instance_valid(e) and e.position.distance_to(ppos) <= 300.0:
			e.take_damage(dmg, ppos)
			_spawn_floating_text("💥-%d" % dmg, e.position + Vector2(0, -48), Color(1.0, 0.94, 0.30))
	SD3State.state_changed.emit()

func _process(delta: float) -> void:
	if shake_timer > 0.0:
		shake_timer -= delta
		camera.offset = Vector2(randf_range(-6.0, 6.0), randf_range(-6.0, 6.0))
	else:
		camera.offset = Vector2.ZERO
	if hitstop_timer > 0.0:
		hitstop_timer -= delta
		return
	if paused_ui:
		return

	SD3State.advance_time(delta * 0.005)
	night_tint.color.a = lerpf(night_tint.color.a, 0.26 if SD3State.is_night() else 0.0, delta * 2.0)

	if attack_cd > 0.0:
		attack_cd -= delta
	if SD3State.cd_ranged > 0.0:
		SD3State.cd_ranged = maxf(0.0, SD3State.cd_ranged - delta)
	if SD3State.cd_dash > 0.0:
		SD3State.cd_dash = maxf(0.0, SD3State.cd_dash - delta)
	if SD3State.cd_aoe > 0.0:
		SD3State.cd_aoe = maxf(0.0, SD3State.cd_aoe - delta)

	var dir := Input.get_vector("move_left", "move_right", "move_up", "move_down")
	var next_pos := hero_node.position
	if dash_timer > 0.0:
		dash_timer -= delta
		next_pos += dash_vec * (MOVE_SPEED * 3.1) * delta
	elif dir != Vector2.ZERO:
		aim_dir = dir.normalized()
		next_pos += dir * MOVE_SPEED * delta

	if not in_dungeon and ow_map:
		hero_node.position = ow_map.resolve_collision(next_pos, 14.0)
	else:
		hero_node.position = Vector2(clampf(next_pos.x, 90.0, 1190.0), clampf(next_pos.y, 170.0, 630.0))
	hero_anim.update_move(dir, delta)

	camera.position = camera.position.lerp(hero_node.position, minf(1.0, delta * 8.0))
	if not in_dungeon:
		_update_overworld_region(hero_node.position)
	minimap_ctrl.queue_redraw()
	aoe_layer.queue_redraw()
	SD3State.state_changed.emit()

	if (Input.is_action_just_pressed("attack") or Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT)) and attack_cd <= 0.0:
		if Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT):
			var md := get_global_mouse_position() - hero_node.position
			if md.length_squared() > 4.0:
				aim_dir = md.normalized()
		_skill_basic()
		attack_cd = 0.24 if str(SD3State.get_active_hero()["id"]) == "kevin" else 0.30
	if Input.is_mouse_button_pressed(MOUSE_BUTTON_RIGHT) and SD3State.cd_aoe <= 0.0:
		_skill_aoe()

	for d in dungeon_doors:
		if hero_node.position.distance_to(d["pos"]) < 52.0:
			var tgt: String = str(d["target"])
			if tgt == "overworld":
				load_overworld(last_overworld_pos)
			else:
				load_dungeon(tgt)
			return

	for e in enemies:
		if not is_instance_valid(e):
			continue
		if not in_dungeon and e.position.distance_to(hero_node.position) > 520.0:
			continue
		var edmg: int = e.step_ai(hero_node.position, delta)
		if not in_dungeon and ow_map:
			e.position = ow_map.resolve_collision(e.position, 14.0)
		if edmg > 0 and dash_timer <= 0.0:
			_damage_hero(edmg)

	for i in range(aoe_telegraphs.size() - 1, -1, -1):
		var a: Dictionary = aoe_telegraphs[i]
		a["timer"] -= delta
		if a["timer"] <= 0.0:
			_spawn_vfx("big-explosion", a["pos"], 1.15)
			SfxManager.play_hit()
			if hero_node.position.distance_to(a["pos"]) < float(a["radius"]) and dash_timer <= 0.0:
				_damage_hero(int(a["dmg"]))
			aoe_telegraphs.remove_at(i)

	for i in range(projectiles.size() - 1, -1, -1):
		var pr: Dictionary = projectiles[i]
		pr["life"] -= delta
		pr["pos"] += pr["vel"] * delta
		if is_instance_valid(pr["node"]):
			pr["node"].position = pr["pos"] - Vector2(8, 8)
		if pr["from_hero"]:
			for e in enemies.duplicate():
				if is_instance_valid(e) and pr["pos"].distance_to(e.position - Vector2(0, 22)) < (62.0 if e.is_boss else 34.0):
					e.take_damage(int(pr["dmg"]), pr["pos"])
					_spawn_floating_text("-%d" % int(pr["dmg"]), e.position + Vector2(0, -42), Color(1.0, 0.85, 0.35))
					SfxManager.play_hit()
					if not pr.get("piercing", false):
						pr["life"] = 0.0
					break
		else:
			if pr["pos"].distance_to(hero_node.position - Vector2(0, 22)) < 24.0 and dash_timer <= 0.0:
				_damage_hero(int(pr["dmg"]))
				pr["life"] = 0.0
		if pr["life"] <= 0.0:
			if is_instance_valid(pr["node"]):
				pr["node"].queue_free()
			projectiles.remove_at(i)

func _draw_aoes() -> void:
	for a in aoe_telegraphs:
		var prog := 1.0 - (float(a["timer"]) / float(a["max_t"]))
		var p: Vector2 = a["pos"]
		var r: float = float(a["radius"])
		aoe_layer.draw_circle(p, r, Color(1.0, 0.15, 0.18, 0.20))
		aoe_layer.draw_circle(p, r * prog, Color(1.0, 0.28, 0.18, 0.38))
		aoe_layer.draw_arc(p, r, 0.0, TAU, 28, Color(1.0, 0.35, 0.25, 0.92), 2.5)

func _update_overworld_region(p: Vector2) -> void:
	var rname := "🏘️ 마나의 성도 마을"
	if p.x > 1800.0 and p.y < 2100.0:
		rname = "🌲 라비의 요정 숲 (💧동쪽 폭포 동굴)"
	elif p.x <= 1800.0 and p.y >= 1350.0:
		rname = "🌿 남부 대초원"
	elif p.x > 3300.0 and p.y >= 2100.0:
		rname = "☁️ 고대 유적 & 신수의 성전 고원"
	elif p.x > 1800.0 and p.y >= 2100.0:
		rname = "🌿 남부 유적 숲길"
	if rname != current_region_name:
		current_region_name = rname
		region_lbl.text = "  " + rname

func _draw_minimap() -> void:
	var sz := Vector2(180.0, 120.0)
	if not in_dungeon and ow_map and ow_map.ground_tex:
		minimap_ctrl.draw_texture_rect(ow_map.ground_tex, Rect2(Vector2.ZERO, sz), false)
	else:
		minimap_ctrl.draw_rect(Rect2(Vector2.ZERO, sz), Color(0.10, 0.14, 0.22, 0.95))
	var sx := sz.x / world_bounds.x
	var sy := sz.y / world_bounds.y
	for d in dungeon_doors:
		var dp: Vector2 = d["pos"]
		var dc := Color(0.35, 0.9, 1.0) if str(d["target"]) == "cave" else Color(1.0, 0.3, 0.3)
		minimap_ctrl.draw_circle(Vector2(dp.x * sx, dp.y * sy), 4.2, dc)
	for e in enemies:
		if is_instance_valid(e):
			minimap_ctrl.draw_circle(Vector2(e.position.x * sx, e.position.y * sy), 2.2, Color(1.0, 0.28, 0.28))
	if is_instance_valid(hero_node):
		minimap_ctrl.draw_circle(Vector2(hero_node.position.x * sx, hero_node.position.y * sy), 4.2, Color(1.0, 0.96, 0.2))

func _damage_hero(dmg: int) -> void:
	var h: Dictionary = SD3State.get_active_hero()
	h["hp"] = maxi(0, int(h["hp"]) - dmg)
	hero_anim.flash_hit()
	_spawn_floating_text("-%d" % dmg, hero_node.position + Vector2(0, -48), Color(1.0, 0.25, 0.25))
	shake_timer = 0.1
	if int(h["hp"]) <= 0:
		SD3State.full_party_heal()
		SD3State.log_message.emit("💀 쓰러졌습니다! 마나의 여신상 축복으로 마을에서 부활했습니다.")
		load_overworld(Vector2.ZERO)
	SD3State.state_changed.emit()

func _on_enemy_died(e) -> void:
	_spawn_vfx("small-explosion", e.position, 1.3 if e.is_boss else 0.85)
	SfxManager.play_coin()
	SD3State.luc += e.luc_reward
	var lv_msgs := SD3State.add_party_xp(e.xp_reward)
	for lm in lv_msgs:
		SD3State.log_message.emit(lm)
		_spawn_floating_text(lm, hero_node.position + Vector2(-70, -70), Color(1.0, 0.95, 0.35))
	if e.is_boss or randf() < 0.35:
		_spawn_chest(e.position)
	if e.is_boss:
		SD3State.boss_defeated = true
		SD3State.inventory["mystery_seed"] = int(SD3State.inventory.get("mystery_seed", 0)) + 1
		SfxManager.play_jackpot()
		SD3State.log_message.emit("🏆 신수 '풀메탈 해거' 격파!! [???의 씨앗] 획득! 마나 여신상에서 2차 전직에 도전하세요!")
	enemies.erase(e)
	e.queue_free()
	SD3State.state_changed.emit()

func _spawn_chest(pos: Vector2) -> void:
	var n := Node2D.new()
	n.position = pos
	entities.add_child(n)
	var vfx := AnimatedSprite2D.new()
	vfx.set_script(PixelFxScript)
	vfx.set("fx_name", "chest-open")
	vfx.scale = Vector2(1.15, 1.15)
	n.add_child(vfx)
	var lbl := Label.new()
	lbl.text = "🎁 [F] 보물상자 룰렛"
	lbl.position = Vector2(-58, -46)
	lbl.add_theme_color_override("font_color", Color(1.0, 0.92, 0.35))
	n.add_child(lbl)
	chests.append({"pos": pos, "node": n})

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
	tw.tween_property(lbl, "position:y", pos.y - 28.0, 0.65)
	tw.parallel().tween_property(lbl, "modulate:a", 0.0, 0.65)
	tw.tween_callback(lbl.queue_free)
