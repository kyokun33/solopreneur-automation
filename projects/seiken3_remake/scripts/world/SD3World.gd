extends Node2D
class_name SD3World

## Upgraded Seiken Densetsu 3 Action-RPG Engine!
## - True 2880x1920 Tile Open World with REAL Y-Sort 2.5D Trees/Houses/Statues & Solid Collision!
## - 6 Completely Distinct Animated Hero Rigs, Weapons, Combat Styles & Signature Skills (Q / F / Tab)!
## - Telegraphed Action-RPG Monsters & Multi-Pattern Boss (Red Meteor AoE Rings, Cleaves, Lunges)!

const Loader := preload("res://scripts/core/AssetLoader.gd")
const PixelFxScript := preload("res://scripts/core/PixelFxPlayer.gd")
const HeroVisualScript := preload("res://scripts/entities/SD3HeroVisual.gd")
const HeroDBScript := preload("res://scripts/data/HeroDB.gd")
const EnemyScript := preload("res://scripts/entities/SD3Enemy.gd")
const OpenWorldScript := preload("res://scripts/world/OpenWorldMap.gd")
const RingUIScript := preload("res://scripts/ui/SD3RingUI.gd")
const RouletteScript := preload("res://scripts/ui/RouletteOverlay.gd")
const TownServicesScript := preload("res://scripts/ui/TownServicesOverlay.gd")

const MOVE_SPEED := 265.0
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

var hero_nodes: Array[Node2D] = []
var hero_visuals: Array[Node2D] = []
var hero_tags: Array[Label] = []
var enemies: Array = []
var projectiles: Array[Dictionary] = [] # both hero & enemy projectiles!
var aoe_telegraphs: Array[Dictionary] = []
var chests: Array[Dictionary] = []
var dungeon_doors: Array[Dictionary] = []
var interactables: Array[Dictionary] = []
var world_spots: Dictionary = {}

var world_bounds: Vector2 = Vector2(2880.0, 1920.0)
var in_dungeon: bool = false
var last_overworld_pos: Vector2 = Vector2(552, 614)
var current_region_name: String = "🏘️ 마나의 성도 마을"

var aim_dir: Vector2 = Vector2.DOWN
var attack_cd: float = 0.0
var dash_cd: float = 0.0
var dash_timer: float = 0.0
var dash_vec: Vector2 = Vector2.ZERO
var hitstop_timer: float = 0.0
var shake_timer: float = 0.0
var ai_cd: Array[float] = [0.0, 0.0, 0.0]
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
	camera.position = Vector2(640, 360)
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
	reg_panel.offset_right = 340.0
	reg_panel.offset_bottom = 92.0
	ui_layer.add_child(reg_panel)
	region_lbl = Label.new()
	region_lbl.text = "  🏘️ 마나의 성도 마을"
	region_lbl.add_theme_color_override("font_color", Color(1.0, 0.94, 0.45))
	reg_panel.add_child(region_lbl)

	var map_panel := PanelContainer.new()
	map_panel.offset_left = 1070.0
	map_panel.offset_top = 56.0
	map_panel.offset_right = 1264.0
	map_panel.offset_bottom = 176.0
	ui_layer.add_child(map_panel)
	minimap_ctrl = Control.new()
	minimap_ctrl.custom_minimum_size = Vector2(180, 108)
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
	for hn in hero_nodes:
		if is_instance_valid(hn):
			hn.queue_free()
	hero_nodes.clear()
	hero_visuals.clear()
	hero_tags.clear()

	for i in range(SD3State.party.size()):
		var h: Dictionary = SD3State.party[i]
		var node := Node2D.new()
		node.position = Vector2(552 + (i - 1) * 56, 614)
		entities.add_child(node)

		var vis := Node2D.new()
		vis.set_script(HeroVisualScript)
		vis.setup(str(h["id"]))
		node.add_child(vis)

		var tag := Label.new()
		tag.text = str(h["name"])
		tag.position = Vector2(-24, -76)
		node.add_child(tag)

		hero_nodes.append(node)
		hero_visuals.append(vis)
		hero_tags.append(tag)

func _clear_world_objects() -> void:
	for c in ground_layer.get_children():
		c.queue_free()
	ow_map = null
	dungeon_bg = null
	# Keep hero_nodes in entities, free everything else!
	for c in entities.get_children():
		if not (c in hero_nodes):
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

	# Town & Field Interactables (exact alignment with Y-Sort buildings & statues!)
	_add_interactable("statue", "🗽 황금 여신상 [E]", world_spots["statue_pos"] + Vector2(0, 26), Color(1.0, 0.94, 0.42))
	_add_interactable("statue", "🗽 야외 여신상 [E]", world_spots["field_statue_pos"] + Vector2(0, 26), Color(1.0, 0.94, 0.42))
	_add_interactable("inn", "🛏️ 여관/화분 [E]", world_spots["inn_pos"], Color(0.55, 1.0, 0.72))
	_add_interactable("shop", "🏪 도구 상점 [E]", world_spots["shop_pos"], Color(0.65, 0.90, 1.0))

	# Dedicated Dungeon Entrances
	_add_dungeon_door("cave", "💧 [던전] 폭포 동굴\n(입장!)", world_spots["cave_door_pos"], Color(0.45, 0.88, 1.0))
	_add_dungeon_door("boss", "🔥 [보스] 신수의 성전\n(풀메탈 해거!)", world_spots["boss_door_pos"], Color(1.0, 0.45, 0.45))

	# Wild Monsters across connected biomes (Rabites, Dark Wisps, Goblin Axe Knights)
	_spawn_enemy("slime", Vector2(1420, 560), 1, false)
	_spawn_enemy("slime", Vector2(1680, 620), 1, false)
	_spawn_enemy("bat", Vector2(1880, 480), 1, false)
	_spawn_enemy("slime", Vector2(540, 1180), 1, false)
	_spawn_enemy("slime", Vector2(720, 1340), 1, false)
	_spawn_enemy("bat", Vector2(880, 1220), 1, false)
	_spawn_enemy("flying-skull", Vector2(2050, 620), 2, false)
	_spawn_enemy("bat", Vector2(2240, 480), 2, false)
	_spawn_enemy("flying-skull", Vector2(1740, 1380), 2, false)
	_spawn_enemy("flying-skull", Vector2(2150, 1420), 2, false)
	_spawn_enemy("bat", Vector2(2360, 1260), 3, false)

	_spawn_chest(Vector2(1980, 820))
	_spawn_chest(Vector2(420, 1480))

	var target_spawn: Vector2 = spawn_pos if spawn_pos != Vector2.ZERO else world_spots["town_spawn"]
	_place_party(target_spawn)
	SD3State.log_message.emit("🗺️ [진짜 오픈월드 대륙] 동쪽 다리를 건너 요정 숲으로! Space:공격 | Q:직업스킬(MP8) | F:필살기 | Shift:대시회피 | 1/2/3:캐릭터교체")
	SD3State.state_changed.emit()

func load_dungeon(dungeon_id: String) -> void:
	if not in_dungeon:
		last_overworld_pos = hero_nodes[SD3State.active_idx].position + Vector2(0, 72)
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
		_add_interactable("statue", "🗽 동굴 여신상 [E]", Vector2(230, 430), Color(1.0, 0.92, 0.35))
		_spawn_enemy("flying-skull", Vector2(520, 390), 2, false)
		_spawn_enemy("flying-skull", Vector2(760, 390), 2, false)
		_spawn_enemy("bat", Vector2(640, 440), 2, false)
		_spawn_chest(Vector2(980, 440))
		_add_dungeon_door("overworld", "🚪 오픈월드 복귀", Vector2(600, 610), Color(0.55, 1.0, 0.72))
		_add_dungeon_door("boss", "🔥 심층 신수 보스전!", Vector2(890, 275), Color(1.0, 0.45, 0.45))
		_place_party(Vector2(600, 520))
		region_lbl.text = "  💧 [던전] 폭포 동굴 내부"
	elif dungeon_id == "boss":
		dungeon_bg.texture = Loader.load_tex("res://assets/bg/sd3_boss_bg.png")
		_spawn_enemy("flying-skull", Vector2(640, 290), 3, true)
		_spawn_enemy("bat", Vector2(440, 360), 2, false)
		_spawn_enemy("bat", Vector2(840, 360), 2, false)
		_add_dungeon_door("overworld", "🚪 오픈월드 복귀", Vector2(640, 615), Color(0.55, 1.0, 0.72))
		_place_party(Vector2(640, 520))
		region_lbl.text = "  🔥 [보스 던전] 신수의 성전"
	SD3State.state_changed.emit()

func _place_party(pos: Vector2) -> void:
	for i in range(hero_nodes.size()):
		var p := pos + Vector2((i - 1) * 44, 0)
		hero_nodes[i].position = ow_map.resolve_collision(p) if (not in_dungeon and ow_map) else p
	camera.position = hero_nodes[SD3State.active_idx].position

func _on_zone_requested(zone_id: String) -> void:
	if world_spots.is_empty():
		return
	var dest: Vector2 = world_spots["town_spawn"]
	if zone_id == "forest":
		dest = Vector2(1480, 550)
	elif zone_id == "cave":
		dest = world_spots["cave_door_pos"] + Vector2(0, 85)
	elif zone_id == "boss":
		dest = world_spots["boss_door_pos"] + Vector2(-95, 0)
	if in_dungeon:
		load_overworld(dest)
	else:
		_place_party(dest)

func _add_interactable(kind: String, title: String, pos: Vector2, col: Color) -> void:
	var n := Node2D.new()
	n.position = pos
	entities.add_child(n)
	var lbl := Label.new()
	lbl.text = title
	lbl.position = Vector2(-58, -18)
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
	pfx.scale = Vector2(1.4, 1.4)
	n.add_child(pfx)
	var lbl := Label.new()
	lbl.text = title
	lbl.position = Vector2(-78, -72)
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
		_spawn_projectile(orig, vel, col, dmg, false)
	)
	e.spawn_aoe_telegraph.connect(func(apos: Vector2, rad: float, dmg: int):
		aoe_telegraphs.append({"pos": apos, "radius": rad, "dmg": dmg, "timer": 0.9, "max_t": 0.9})
	)
	entities.add_child(e)
	enemies.append(e)

func _spawn_projectile(orig: Vector2, vel: Vector2, col: Color, dmg: int, from_hero: bool) -> void:
	var orb := ColorRect.new()
	orb.size = Vector2(14, 14) if from_hero else Vector2(16, 16)
	orb.position = orig - orb.size * 0.5
	orb.color = col
	entities.add_child(orb)
	projectiles.append({"node": orb, "pos": orig, "vel": vel, "dmg": dmg, "from_hero": from_hero, "life": 2.4})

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
				ring_ui.open_at(hero_nodes[SD3State.active_idx].position)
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
		if event.keycode == KEY_1:
			SD3State.switch_active_hero(0)
		elif event.keycode == KEY_2:
			SD3State.switch_active_hero(1)
		elif event.keycode == KEY_3:
			SD3State.switch_active_hero(2)
		elif event.keycode == KEY_C:
			SD3State.cycle_active_hero()
		elif event.keycode == KEY_E:
			_try_interact()
		elif event.keycode == KEY_Q:
			_try_signature_skill()
		elif event.keycode == KEY_F:
			_try_special_attack()

func _try_interact() -> void:
	var ppos := hero_nodes[SD3State.active_idx].position
	for i in range(chests.size() - 1, -1, -1):
		if ppos.distance_to(chests[i]["pos"]) < 72.0:
			if is_instance_valid(chests[i]["node"]):
				chests[i]["node"].queue_free()
			chests.remove_at(i)
			paused_ui = true
			roulette_ui.open_roulette()
			return
	for inter in interactables:
		if ppos.distance_to(inter["pos"]) < 95.0:
			paused_ui = true
			services_ui.open_mode(str(inter["kind"]))
			return

func _on_roulette_finished(success: bool, reward_text: String) -> void:
	paused_ui = false
	if not success:
		_damage_hero(SD3State.active_idx, 18)
	SD3State.log_message.emit(reward_text)
	_spawn_floating_text(reward_text, hero_nodes[SD3State.active_idx].position + Vector2(-95, -75), Color(1.0, 0.92, 0.35))

func _on_ring_command(cmd_id: String) -> void:
	paused_ui = false
	var h: Dictionary = SD3State.get_active_hero()
	var ppos := hero_nodes[SD3State.active_idx].position
	match cmd_id:
		"candy":
			if int(SD3State.inventory.get("candy", 0)) > 0:
				SD3State.inventory["candy"] -= 1
				h["hp"] = mini(int(h["max_hp"]), int(h["hp"]) + 50)
				SfxManager.play_levelup()
				_spawn_floating_text("🍬 HP +50!", ppos + Vector2(-35, -55), Color(0.45, 1.0, 0.6))
		"chocolate":
			if int(SD3State.inventory.get("chocolate", 0)) > 0:
				SD3State.inventory["chocolate"] -= 1
				h["hp"] = mini(int(h["max_hp"]), int(h["hp"]) + 140)
				SfxManager.play_levelup()
				_spawn_floating_text("🍫 HP +140!", ppos + Vector2(-40, -55), Color(0.45, 1.0, 0.6))
		"walnut":
			if int(SD3State.inventory.get("walnut", 0)) > 0:
				SD3State.inventory["walnut"] -= 1
				h["mp"] = mini(int(h["max_mp"]), int(h["mp"]) + 30)
				SfxManager.play_capture()
				_spawn_floating_text("🌰 MP +30!", ppos + Vector2(-35, -55), Color(0.45, 0.85, 1.0))
		"cup_of_wishes":
			if int(SD3State.inventory.get("cup_of_wishes", 0)) > 0:
				for ally in SD3State.party:
					if int(ally["hp"]) <= 0:
						SD3State.inventory["cup_of_wishes"] -= 1
						ally["hp"] = int(int(ally["max_hp"]) * 0.6)
						SfxManager.play_jackpot()
						_spawn_floating_text("🏆 %s 부활!" % ally["name"], ppos + Vector2(-45, -60), Color(1.0, 0.92, 0.35))
						break
		"magic":
			_try_signature_skill()
	SD3State.state_changed.emit()

func _try_signature_skill() -> void:
	# Unique Q Class Skill per Hero (MP 8)!
	var idx := SD3State.active_idx
	var h: Dictionary = SD3State.party[idx]
	var ppos := hero_nodes[idx].position
	if int(h["mp"]) < 8:
		_spawn_floating_text("⚠️ MP 부족 (필요: 8)", ppos + Vector2(-50, -55), Color(1.0, 0.4, 0.4))
		return
	h["mp"] = int(h["mp"]) - 8
	var hid := str(h["id"])
	var mag := SD3State.get_hero_mag(h)
	var atk := SD3State.get_hero_atk(h)
	hero_visuals[idx].play_attack(aim_dir)
	match hid:
		"charlotte":
			for ally in SD3State.party:
				if int(ally["hp"]) > 0:
					ally["hp"] = mini(int(ally["max_hp"]), int(ally["hp"]) + mag + 40)
			SfxManager.play_jackpot()
			_spawn_vfx("frost-nova", ppos, 1.35)
			_spawn_floating_text("✨ 힐 라이트! 파티 전원 회복!", ppos + Vector2(-75, -68), Color(0.45, 1.0, 0.72))
		"riesz":
			for ally in SD3State.party:
				ally["atk_buff"] = 18.0
			SfxManager.play_levelup()
			_spawn_vfx("rune-circle", ppos, 1.45)
			_spawn_floating_text("🌬️ 발키리 파워업! 전원 공격력 1.35배!", ppos + Vector2(-95, -68), Color(1.0, 0.88, 0.35))
		"angela":
			SfxManager.play_jackpot()
			for ang in [-0.35, -0.17, 0.0, 0.17, 0.35]:
				_spawn_projectile(ppos + Vector2(0, -20), aim_dir.rotated(ang) * 340.0, Color(0.88, 0.38, 1.0), mag + 18, true)
			_spawn_floating_text("🔮 5연발 파이어볼!!", ppos + Vector2(-58, -65), Color(0.9, 0.55, 1.0))
		"hawkeye":
			SfxManager.play_slash()
			for ang in [-0.45, -0.22, 0.0, 0.22, 0.45]:
				_spawn_projectile(ppos + Vector2(0, -20), aim_dir.rotated(ang) * 410.0, Color(0.32, 0.95, 1.0), atk + 10, true)
			_spawn_floating_text("🗡️ 수리검 난사!!", ppos + Vector2(-50, -65), Color(0.35, 0.95, 1.0))
		"kevin":
			SfxManager.play_jackpot()
			dash_timer = 0.18
			dash_vec = aim_dir
			_spawn_vfx("big-explosion", ppos + aim_dir * 65.0, 1.2)
			for e in enemies.duplicate():
				if is_instance_valid(e) and e.position.distance_to(ppos + aim_dir * 55.0) < 130.0:
					e.take_damage(int(atk * 1.9), ppos)
			_spawn_floating_text("👊 선풍 돌진권!!", ppos + Vector2(-55, -65), Color(1.0, 0.45, 0.28))
		_: # Duran Sword Wave!
			SfxManager.play_slash()
			_spawn_projectile(ppos + Vector2(0, -20), aim_dir * 380.0, Color(1.0, 0.92, 0.32), int(atk * 1.7), true)
			_spawn_vfx("double-slash", ppos + aim_dir * 55.0, 1.6)
			_spawn_floating_text("⚔️ 황금 검기 파동!!", ppos + Vector2(-58, -65), Color(1.0, 0.92, 0.32))
	SD3State.state_changed.emit()

func _try_special_attack() -> void:
	var idx := SD3State.active_idx
	var h: Dictionary = SD3State.party[idx]
	var gauge := float(h.get("special_gauge", 0.0))
	if gauge < 100.0:
		_spawn_floating_text("필살기 게이지 부족 (%d/100)" % int(gauge), hero_nodes[idx].position + Vector2(-65, -55), Color(0.85, 0.85, 0.9))
		return
	var sp_lv := mini(3, int(gauge / 100.0))
	h["special_gauge"] = 0.0
	var tpl: Dictionary = HeroDBScript.get_hero(str(h["id"]))
	var sp_name: String = str(tpl["specials"][sp_lv - 1])
	var ppos := hero_nodes[idx].position
	var dmg := int(SD3State.get_hero_atk(h) * (2.4 + float(sp_lv) * 0.9))
	hero_visuals[idx].play_attack(aim_dir)
	SfxManager.play_jackpot()
	_spawn_vfx("big-explosion", ppos + aim_dir * 45.0, 1.4 + float(sp_lv) * 0.35)
	_spawn_vfx("frost-nova", ppos, 1.3 + float(sp_lv) * 0.25)
	_spawn_floating_text("⚡ [%s] %s!! (%d)" % [h["name"], sp_name, dmg], ppos + Vector2(-95, -75), Color(1.0, 0.94, 0.32))
	hitstop_timer = 0.08
	shake_timer = 0.22
	for e in enemies.duplicate():
		if is_instance_valid(e) and e.position.distance_to(ppos) < (200.0 + float(sp_lv) * 50.0):
			e.take_damage(dmg, ppos)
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

	SD3State.advance_time(delta * 0.006)
	var target_alpha := 0.28 if SD3State.is_night() else 0.0
	night_tint.color.a = lerpf(night_tint.color.a, target_alpha, delta * 2.0)

	if attack_cd > 0.0:
		attack_cd -= delta
	if dash_cd > 0.0:
		dash_cd -= delta
	for h in SD3State.party:
		if float(h.get("atk_buff", 0.0)) > 0.0:
			h["atk_buff"] = maxf(0.0, float(h["atk_buff"]) - delta)

	var act_i := SD3State.active_idx
	var pnode := hero_nodes[act_i]
	var dir := Input.get_vector("move_left", "move_right", "move_up", "move_down")
	var next_pos := pnode.position
	if dash_timer > 0.0:
		dash_timer -= delta
		next_pos += dash_vec * (MOVE_SPEED * 2.9) * delta
	elif dir != Vector2.ZERO:
		aim_dir = dir.normalized()
		if Input.is_key_pressed(KEY_SHIFT) and dash_cd <= 0.0:
			dash_timer = 0.15
			dash_vec = aim_dir
			dash_cd = 0.62
			SfxManager.play_slash()
		else:
			next_pos += dir * MOVE_SPEED * delta

	if not in_dungeon and ow_map:
		pnode.position = ow_map.resolve_collision(next_pos, 14.0)
	else:
		pnode.position = Vector2(clampf(next_pos.x, 90.0, 1190.0), clampf(next_pos.y, 170.0, 630.0))
	hero_visuals[act_i].update_move(dir, delta)

	camera.position = camera.position.lerp(pnode.position, minf(1.0, delta * 8.0))
	if not in_dungeon:
		_update_overworld_region(pnode.position)
	minimap_ctrl.queue_redraw()
	aoe_layer.queue_redraw()

	for i in range(hero_tags.size()):
		var h: Dictionary = SD3State.party[i]
		var beast := "🐺" if (str(h["id"]) == "kevin" and SD3State.is_night()) else ""
		hero_tags[i].text = ("▼ " if i == act_i else "") + beast + str(h["name"])
		hero_tags[i].add_theme_color_override("font_color", Color(1.0, 0.95, 0.35) if i == act_i else Color(0.85, 0.9, 1.0))

	if (Input.is_action_just_pressed("attack") or Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT)) and attack_cd <= 0.0:
		if Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT):
			var md := get_global_mouse_position() - pnode.position
			if md.length_squared() > 4.0:
				aim_dir = md.normalized()
		_do_hero_basic_attack(act_i)
		attack_cd = 0.24 if str(SD3State.party[act_i]["id"]) in ["kevin", "hawkeye"] else 0.30
	if Input.is_mouse_button_pressed(MOUSE_BUTTON_RIGHT) and attack_cd <= 0.0:
		_try_special_attack()
		attack_cd = 0.4

	# AI Party Members follow & fight!
	for i in range(hero_nodes.size()):
		if i == act_i or int(SD3State.party[i]["hp"]) <= 0:
			continue
		if ai_cd[i] > 0.0:
			ai_cd[i] -= delta
		var anode := hero_nodes[i]
		var target = _find_nearest_enemy(anode.position)
		if target != null and anode.position.distance_to(pnode.position) < 320.0:
			var diff: Vector2 = target.position - anode.position
			var want_range := 160.0 if str(SD3State.party[i]["id"]) == "angela" else 52.0
			if diff.length() > want_range:
				var mv := anode.position + diff.normalized() * 200.0 * delta
				anode.position = ow_map.resolve_collision(mv, 12.0) if (not in_dungeon and ow_map) else mv
				hero_visuals[i].update_move(diff.normalized(), delta)
			elif ai_cd[i] <= 0.0:
				ai_cd[i] = 0.95
				var adir := diff.normalized()
				hero_visuals[i].play_attack(adir)
				var dmg := SD3State.get_hero_atk(SD3State.party[i])
				if str(SD3State.party[i]["id"]) == "angela":
					_spawn_projectile(anode.position + Vector2(0, -20), adir * 320.0, Color(0.85, 0.45, 1.0), SD3State.get_hero_mag(SD3State.party[i]), true)
				else:
					target.take_damage(dmg, anode.position)
					_spawn_floating_text("-%d" % dmg, target.position + Vector2(10, -28), Color(0.7, 0.92, 1.0))
				SD3State.party[i]["special_gauge"] = minf(SD3State.get_max_gauge(SD3State.party[i]), float(SD3State.party[i]["special_gauge"]) + 20.0)
				SD3State.state_changed.emit()
		else:
			var dest := pnode.position + Vector2(-52.0 if i == 0 or (act_i == 0 and i == 1) else 52.0, 24.0)
			var dvec := dest - anode.position
			if dvec.length() > 16.0:
				var mv := anode.position + dvec.normalized() * 225.0 * delta
				anode.position = ow_map.resolve_collision(mv, 12.0) if (not in_dungeon and ow_map) else mv
				hero_visuals[i].update_move(dvec.normalized(), delta)
			else:
				hero_visuals[i].update_move(Vector2.ZERO, delta)

	# Dungeon Doors
	for d in dungeon_doors:
		if pnode.position.distance_to(d["pos"]) < 48.0:
			var tgt: String = str(d["target"])
			if tgt == "overworld":
				load_overworld(last_overworld_pos)
			else:
				load_dungeon(tgt)
			return

	# Enemy AI + Solid Collision!
	for e in enemies:
		if not is_instance_valid(e):
			continue
		if not in_dungeon and e.position.distance_to(pnode.position) > 460.0:
			continue
		var edmg: int = e.step_ai(pnode.position, delta)
		if not in_dungeon and ow_map:
			e.position = ow_map.resolve_collision(e.position, 14.0)
		if edmg > 0 and dash_timer <= 0.0:
			_damage_hero(act_i, edmg)

	# Step AoE Telegraph Circles (Boss Meteors!)
	for i in range(aoe_telegraphs.size() - 1, -1, -1):
		var a: Dictionary = aoe_telegraphs[i]
		a["timer"] -= delta
		if a["timer"] <= 0.0:
			_spawn_vfx("big-explosion", a["pos"], 1.15)
			SfxManager.play_hit()
			if pnode.position.distance_to(a["pos"]) < float(a["radius"]) and dash_timer <= 0.0:
				_damage_hero(act_i, int(a["dmg"]))
			aoe_telegraphs.remove_at(i)

	# Step Projectiles (Hero & Enemy!)
	for i in range(projectiles.size() - 1, -1, -1):
		var pr: Dictionary = projectiles[i]
		pr["life"] -= delta
		pr["pos"] += pr["vel"] * delta
		if is_instance_valid(pr["node"]):
			pr["node"].position = pr["pos"] - Vector2(7, 7)
		if pr["from_hero"]:
			for e in enemies.duplicate():
				if is_instance_valid(e) and pr["pos"].distance_to(e.position - Vector2(0, 16)) < (48.0 if e.is_boss else 28.0):
					e.take_damage(int(pr["dmg"]), pr["pos"])
					_spawn_floating_text("-%d" % int(pr["dmg"]), e.position + Vector2(0, -36), Color(0.9, 0.65, 1.0))
					SfxManager.play_hit()
					pr["life"] = 0.0
					break
		else:
			if pr["pos"].distance_to(pnode.position - Vector2(0, 20)) < 24.0 and dash_timer <= 0.0:
				_damage_hero(act_i, int(pr["dmg"]))
				pr["life"] = 0.0
		if pr["life"] <= 0.0:
			if is_instance_valid(pr["node"]):
				pr["node"].queue_free()
			projectiles.remove_at(i)

func _do_hero_basic_attack(hero_idx: int) -> void:
	SfxManager.play_slash()
	hero_visuals[hero_idx].play_attack(aim_dir)
	var pnode := hero_nodes[hero_idx]
	var h: Dictionary = SD3State.party[hero_idx]
	var hid := str(h["id"])
	var atk := SD3State.get_hero_atk(h)

	# Hero-Specific Basic Attack Styles!
	if hid == "angela":
		_spawn_projectile(pnode.position + Vector2(0, -20), aim_dir * 360.0, Color(0.88, 0.42, 1.0), SD3State.get_hero_mag(h), true)
		h["special_gauge"] = minf(SD3State.get_max_gauge(h), float(h["special_gauge"]) + 18.0)
		SD3State.state_changed.emit()
		return
	elif hid == "hawkeye":
		for ang in [-0.18, 0.0, 0.18]:
			_spawn_projectile(pnode.position + Vector2(0, -20), aim_dir.rotated(ang) * 390.0, Color(0.45, 0.96, 1.0), int(atk * 0.65), true)

	var reach := 135.0 if hid == "riesz" else (105.0 if hid == "duran" else 88.0)
	var hit_center := pnode.position + Vector2(0, -18) + aim_dir * (reach * 0.55)
	var hit_any := false
	for e in enemies.duplicate():
		if is_instance_valid(e) and e.position.distance_to(hit_center) <= (reach * 0.7 + (25.0 if e.is_boss else 0.0)):
			var dmg := atk + randi_range(-2, 5)
			e.take_damage(dmg, pnode.position)
			_spawn_floating_text("-%d" % dmg, e.position + Vector2(0, -34), Color(1.0, 0.88, 0.28))
			hit_any = true
	if hit_any:
		h["special_gauge"] = minf(SD3State.get_max_gauge(h), float(h["special_gauge"]) + 28.0)
		SfxManager.play_hit()
		hitstop_timer = 0.04
		shake_timer = 0.09
		SD3State.state_changed.emit()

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
	if p.x > 1150.0 and p.y < 1050.0:
		rname = "🌲 라비의 요정 숲 (💧폭포 동굴 방면)"
	elif p.x <= 1150.0 and p.y >= 820.0:
		rname = "🌿 남부 평원 & 초원"
	elif p.x > 1720.0 and p.y >= 1050.0:
		rname = "☁️ 고대 유적 & 신수의 성전 고원"
	elif p.x > 1150.0 and p.y >= 1050.0:
		rname = "🌿 남부 유적 숲길"
	if rname != current_region_name:
		current_region_name = rname
		region_lbl.text = "  " + rname

func _draw_minimap() -> void:
	var sz := Vector2(180.0, 108.0)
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
	if not hero_nodes.is_empty():
		var hp_pos := hero_nodes[SD3State.active_idx].position
		minimap_ctrl.draw_circle(Vector2(hp_pos.x * sx, hp_pos.y * sy), 4.2, Color(1.0, 0.96, 0.2))

func _find_nearest_enemy(from_pos: Vector2):
	var best = null
	var bd := 340.0
	for e in enemies:
		if is_instance_valid(e):
			var d := from_pos.distance_to(e.position)
			if d < bd:
				bd = d
				best = e
	return best

func _damage_hero(hero_idx: int, dmg: int) -> void:
	var h: Dictionary = SD3State.party[hero_idx]
	h["hp"] = maxi(0, int(h["hp"]) - dmg)
	hero_visuals[hero_idx].flash_hit()
	_spawn_floating_text("-%d" % dmg, hero_nodes[hero_idx].position + Vector2(0, -42), Color(1.0, 0.25, 0.25))
	shake_timer = 0.1
	if int(h["hp"]) <= 0:
		SD3State.cycle_active_hero()
		var any_alive := false
		for ally in SD3State.party:
			if int(ally["hp"]) > 0:
				any_alive = true
		if not any_alive:
			SD3State.full_party_heal()
			SD3State.log_message.emit("💀 파티 전멸! 마나의 여신상 축복으로 마을에서 부활했습니다.")
			load_overworld(Vector2.ZERO)
	SD3State.state_changed.emit()

func _on_enemy_died(e) -> void:
	_spawn_vfx("small-explosion", e.position, 1.3 if e.is_boss else 0.85)
	SfxManager.play_coin()
	SD3State.luc += e.luc_reward
	var lv_msgs := SD3State.add_party_xp(e.xp_reward)
	for lm in lv_msgs:
		SD3State.log_message.emit(lm)
		_spawn_floating_text(lm, hero_nodes[SD3State.active_idx].position + Vector2(-70, -70), Color(1.0, 0.95, 0.35))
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
	lbl.text = "🎁 [E] 보물상자 룰렛"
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
