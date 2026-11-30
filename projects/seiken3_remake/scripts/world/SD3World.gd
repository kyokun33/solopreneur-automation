extends Node2D
class_name SD3World

## Seamless 3840x1440 Open-World Seiken Densetsu 3 Engine!
## - Walk continuously from Mana Town -> Western Forest -> Eastern Forest -> South Meadow -> Sanctuary Plateau
##   with smooth Camera2D tracking and ZERO screen transitions!
## - Dedicated separate Dungeon Entrances: [💧 폭포 동굴 던전] & [🔥 신수 보스 던전]
## - Live Minimap HUD + Region Banner + 3-Hero Live Switching + Ring Command + Chest Roulette

const Loader := preload("res://scripts/core/AssetLoader.gd")
const PixelFxScript := preload("res://scripts/core/PixelFxPlayer.gd")
const HeroAnimScript := preload("res://scripts/entities/HeroAnimator.gd")
const HeroDBScript := preload("res://scripts/data/HeroDB.gd")
const EnemyScript := preload("res://scripts/entities/SD3Enemy.gd")
const RingUIScript := preload("res://scripts/ui/SD3RingUI.gd")
const RouletteScript := preload("res://scripts/ui/RouletteOverlay.gd")
const TownServicesScript := preload("res://scripts/ui/TownServicesOverlay.gd")

const MOVE_SPEED := 275.0
const OVERWORLD_SIZE := Vector2(3840.0, 1440.0)
const DUNGEON_SIZE := Vector2(1280.0, 720.0)

var bg_layer: Node2D
var seam_layer: Node2D
var entities: Node2D
var camera: Camera2D
var night_tint: ColorRect
var ring_ui: Node2D
var roulette_ui: PanelContainer
var services_ui: PanelContainer
var ui_layer: CanvasLayer
var region_lbl: Label
var minimap_ctrl: Control

var hero_nodes: Array[Node2D] = []
var hero_anims: Array[AnimatedSprite2D] = []
var hero_tags: Array[Label] = []
var enemies: Array = []
var projectiles: Array[Dictionary] = []
var chests: Array[Dictionary] = []
var dungeon_doors: Array[Dictionary] = []
var interactables: Array[Dictionary] = []

var world_bounds: Vector2 = OVERWORLD_SIZE
var in_dungeon: bool = false
var last_overworld_pos: Vector2 = Vector2(640, 500)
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
	bg_layer = Node2D.new()
	add_child(bg_layer)

	seam_layer = Node2D.new()
	add_child(seam_layer)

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

	# Region Name Floating Banner (top-left under top bar)
	var reg_panel := PanelContainer.new()
	reg_panel.offset_left = 16.0
	reg_panel.offset_top = 56.0
	reg_panel.offset_right = 340.0
	reg_panel.offset_bottom = 92.0
	ui_layer.add_child(reg_panel)
	region_lbl = Label.new()
	region_lbl.text = "  🏘️ 마나의 성도 마을 (오픈월드)"
	region_lbl.add_theme_color_override("font_color", Color(1.0, 0.94, 0.45))
	reg_panel.add_child(region_lbl)

	# Live Open-World Minimap (top-right under top bar)
	var map_panel := PanelContainer.new()
	map_panel.offset_left = 1070.0
	map_panel.offset_top = 56.0
	map_panel.offset_right = 1264.0
	map_panel.offset_bottom = 148.0
	ui_layer.add_child(map_panel)
	minimap_ctrl = Control.new()
	minimap_ctrl.custom_minimum_size = Vector2(180, 76)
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
	load_overworld(Vector2(640, 500))

func rebuild_party_nodes() -> void:
	for hn in hero_nodes:
		if is_instance_valid(hn):
			hn.queue_free()
	hero_nodes.clear()
	hero_anims.clear()
	hero_tags.clear()

	for i in range(SD3State.party.size()):
		var h: Dictionary = SD3State.party[i]
		var node := Node2D.new()
		node.position = Vector2(640 + (i - 1) * 65, 500)
		entities.add_child(node)

		var sh := ColorRect.new()
		sh.size = Vector2(44, 12)
		sh.position = Vector2(-22, -6)
		sh.color = Color(0, 0, 0, 0.45)
		node.add_child(sh)

		var anim := AnimatedSprite2D.new()
		anim.set_script(HeroAnimScript)
		anim.modulate = h["tint"]
		node.add_child(anim)

		var tag := Label.new()
		tag.text = str(h["name"])
		tag.position = Vector2(-26, -86)
		node.add_child(tag)

		hero_nodes.append(node)
		hero_anims.append(anim)
		hero_tags.append(tag)

func _clear_world_objects() -> void:
	for c in bg_layer.get_children():
		c.queue_free()
	for c in seam_layer.get_children():
		c.queue_free()
	for e in enemies:
		if is_instance_valid(e):
			e.queue_free()
	enemies.clear()
	for pr in projectiles:
		if is_instance_valid(pr["node"]):
			pr["node"].queue_free()
	projectiles.clear()
	for ch in chests:
		if is_instance_valid(ch["node"]):
			ch["node"].queue_free()
	chests.clear()
	for d in dungeon_doors:
		if is_instance_valid(d["node"]):
			d["node"].queue_free()
	dungeon_doors.clear()
	for inter in interactables:
		if is_instance_valid(inter["node"]):
			inter["node"].queue_free()
	interactables.clear()

func _add_bg_tile(tex_path: String, grid_x: int, grid_y: int, fh: bool = false, fv: bool = false) -> void:
	var spr := Sprite2D.new()
	spr.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	spr.texture = Loader.load_tex(tex_path)
	spr.position = Vector2(grid_x * 1280.0 + 640.0, grid_y * 720.0 + 360.0)
	spr.flip_h = fh
	spr.flip_v = fv
	bg_layer.add_child(spr)

func load_overworld(spawn_pos: Vector2) -> void:
	_clear_world_objects()
	in_dungeon = false
	SD3State.current_zone = "overworld"
	world_bounds = OVERWORLD_SIZE
	camera.limit_left = 0
	camera.limit_top = 0
	camera.limit_right = int(OVERWORLD_SIZE.x)
	camera.limit_bottom = int(OVERWORLD_SIZE.y)

	# 3x2 Seamless Open-World Continent (3840 x 1440)!
	_add_bg_tile("res://assets/bg/sd3_town_bg.png", 0, 0, false, false)      # Top-Left: Mana Town
	_add_bg_tile("res://assets/bg/sd3_forest_bg.png", 1, 0, false, false)    # Top-Center: Western Rabite Forest
	_add_bg_tile("res://assets/bg/sd3_forest_bg.png", 2, 0, true, false)     # Top-Right: Eastern Ancient Forest (Cave Entrance)
	_add_bg_tile("res://assets/bg/sd3_forest_bg.png", 0, 1, false, true)     # Bottom-Left: Southern Meadow
	_add_bg_tile("res://assets/bg/sd3_forest_bg.png", 1, 1, true, true)      # Bottom-Center: Southern Ruins Forest
	_add_bg_tile("res://assets/bg/sd3_boss_bg.png", 2, 1, false, false)      # Bottom-Right: Sanctuary Plateau (Boss Entrance)

	# Road connector bridges across sector borders so walking feels 100% seamless!
	var road_coords := [
		Rect2(1240, 345, 80, 95),   # Town East Arch -> West Forest
		Rect2(2520, 340, 80, 110),  # West Forest -> East Forest
		Rect2(580, 680, 120, 80),   # Town South -> South Meadow
		Rect2(1860, 680, 120, 80),  # West Forest -> South Ruins
		Rect2(3140, 680, 120, 80),  # East Forest -> Sanctuary Plateau
		Rect2(1240, 1020, 80, 100), # South Meadow -> South Ruins
		Rect2(2520, 1020, 80, 100), # South Ruins -> Sanctuary Plateau
	]
	for rc in road_coords:
		var bridge := ColorRect.new()
		bridge.position = rc.position
		bridge.size = rc.size
		bridge.color = Color(0.82, 0.70, 0.42, 0.52)
		seam_layer.add_child(bridge)

	# Town Interactables (Top-Left Sector)
	_add_interactable("statue", "🗽 황금 마나 여신상\n[E] 회복·스탯·빛/어둠 전직", Vector2(640, 410), Color(1.0, 0.94, 0.42))
	_add_interactable("inn", "🛏️ 여관 & 씨앗 화분\n[E] 휴식·낮밤전환·씨앗심기", Vector2(345, 395), Color(0.55, 1.0, 0.72))
	_add_interactable("shop", "🏪 도구 상점\n[E] 회복템·씨앗 구매", Vector2(885, 355), Color(0.65, 0.90, 1.0))

	# Field Golden Mana Statue in South Ruins (for mid-journey class change/heal!)
	_add_interactable("statue", "🗽 야외 마나 여신상\n[E] 회복 & 전직", Vector2(1920, 1050), Color(1.0, 0.94, 0.42))

	# Dedicated Separate DUNGEON ENTRANCES on the Overworld!
	_add_dungeon_door("cave", "💧 [던전 입구] 폭포 동굴\n(걸어가서 입장!)", Vector2(3280, 260), Color(0.45, 0.88, 1.0))
	_add_dungeon_door("boss", "🔥 [보스 던전] 신수의 성전\n(풀메탈 해거 보스전!)", Vector2(3200, 1060), Color(1.0, 0.45, 0.45))

	# Populate Open-World Monsters across the 5 wild sectors!
	# West Forest (Lv.1)
	_spawn_enemy("slime", Vector2(1620, 320), 1, false)
	_spawn_enemy("slime", Vector2(1920, 440), 1, false)
	_spawn_enemy("bat", Vector2(2180, 290), 1, false)
	# East Forest (Lv.2)
	_spawn_enemy("bat", Vector2(2880, 350), 2, false)
	_spawn_enemy("flying-skull", Vector2(3100, 460), 2, false)
	_spawn_enemy("slime", Vector2(3420, 520), 2, false)
	# South Meadow (Lv.1)
	_spawn_enemy("slime", Vector2(460, 980), 1, false)
	_spawn_enemy("slime", Vector2(780, 1120), 1, false)
	_spawn_enemy("bat", Vector2(960, 960), 1, false)
	# South Ruins (Lv.2)
	_spawn_enemy("flying-skull", Vector2(1680, 940), 2, false)
	_spawn_enemy("flying-skull", Vector2(2180, 1140), 2, false)
	# Sanctuary Plateau Guards (Lv.3)
	_spawn_enemy("flying-skull", Vector2(2920, 980), 3, false)
	_spawn_enemy("bat", Vector2(3460, 980), 3, false)

	# Field Treasure Chests!
	_spawn_chest(Vector2(2360, 560))
	_spawn_chest(Vector2(360, 1220))

	_place_party(spawn_pos)
	SD3State.log_message.emit("🗺️ [오픈월드 대륙] 화면 전환 없이 마을→숲→초원→고원까지 자유롭게 걸어다니고, 💧폭포 동굴 / 🔥신수 던전 입구로 들어가세요!")
	SD3State.state_changed.emit()

func load_dungeon(dungeon_id: String) -> void:
	if not in_dungeon:
		last_overworld_pos = hero_nodes[SD3State.active_idx].position + Vector2(0, 75)
	_clear_world_objects()
	in_dungeon = true
	SD3State.current_zone = dungeon_id
	world_bounds = DUNGEON_SIZE
	camera.limit_left = 0
	camera.limit_top = 0
	camera.limit_right = 1280
	camera.limit_bottom = 720

	if dungeon_id == "cave":
		_add_bg_tile("res://assets/bg/sd3_cave_bg.png", 0, 0)
		_add_interactable("statue", "🗽 동굴 여신상\n[E] 회복 & 전직", Vector2(230, 420), Color(1.0, 0.92, 0.35))
		_spawn_enemy("flying-skull", Vector2(520, 380), 2, false)
		_spawn_enemy("flying-skull", Vector2(760, 380), 2, false)
		_spawn_enemy("bat", Vector2(640, 430), 2, false)
		_spawn_chest(Vector2(980, 440))
		_add_dungeon_door("overworld", "🚪 오픈월드로 나가기", Vector2(600, 610), Color(0.55, 1.0, 0.72))
		_add_dungeon_door("boss", "🔥 심층 신수 보스전!", Vector2(890, 265), Color(1.0, 0.45, 0.45))
		_place_party(Vector2(600, 520))
		region_lbl.text = "  💧 [던전] 폭포 동굴 내부"
		SD3State.log_message.emit("💧 [폭포 동굴 던전] 몬스터를 격파하고 보물상자 룰렛을 열어보세요! (남쪽 출구로 오픈월드 복귀)")
	elif dungeon_id == "boss":
		_add_bg_tile("res://assets/bg/sd3_boss_bg.png", 0, 0)
		_spawn_enemy("flying-skull", Vector2(640, 290), 3, true)
		_spawn_enemy("bat", Vector2(450, 350), 2, false)
		_spawn_enemy("bat", Vector2(830, 350), 2, false)
		_add_dungeon_door("overworld", "🚪 오픈월드로 나가기", Vector2(640, 615), Color(0.55, 1.0, 0.72))
		_place_party(Vector2(640, 520))
		region_lbl.text = "  🔥 [보스 던전] 신수의 성전"
		SD3State.log_message.emit("🔥 [신수의 성전 보스전] 보스 '풀메탈 해거' 출현!! 필살기(F)와 링커맨드(Tab)를 총동원하세요!")
	SD3State.state_changed.emit()

func _place_party(pos: Vector2) -> void:
	for i in range(hero_nodes.size()):
		hero_nodes[i].position = pos + Vector2((i - 1) * 58, 0)
	camera.position = pos

func _on_zone_requested(zone_id: String) -> void:
	match zone_id:
		"town":
			if in_dungeon:
				load_overworld(Vector2(640, 500))
			else:
				_place_party(Vector2(640, 500))
		"forest":
			if in_dungeon:
				load_overworld(Vector2(1750, 420))
			else:
				_place_party(Vector2(1750, 420))
		"cave":
			if in_dungeon:
				load_overworld(Vector2(3280, 360))
			else:
				_place_party(Vector2(3280, 360))
		"boss":
			if in_dungeon:
				load_overworld(Vector2(3200, 1160))
			else:
				_place_party(Vector2(3200, 1160))

func _add_interactable(kind: String, title: String, pos: Vector2, col: Color) -> void:
	var n := Node2D.new()
	n.position = pos
	entities.add_child(n)
	var vfx := AnimatedSprite2D.new()
	vfx.set_script(PixelFxScript)
	vfx.set("fx_name", "torch" if kind != "statue" else "rune-circle")
	vfx.scale = Vector2(0.85, 0.85)
	n.add_child(vfx)
	var lbl := Label.new()
	lbl.text = title
	lbl.position = Vector2(-80, -68)
	lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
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
	lbl.position = Vector2(-84, -74)
	lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	lbl.add_theme_color_override("font_color", col)
	n.add_child(lbl)
	dungeon_doors.append({"target": target_id, "pos": pos, "node": n})

func _spawn_enemy(kind: String, pos: Vector2, tier: int, is_boss: bool) -> void:
	var e := EnemyScript.new()
	e.setup(kind, tier, is_boss)
	e.position = pos
	e.died.connect(_on_enemy_died)
	e.boss_cast.connect(_on_boss_cast)
	entities.add_child(e)
	enemies.append(e)

func _on_boss_cast(origin: Vector2, target_pos: Vector2) -> void:
	var dir := (target_pos - origin).normalized()
	for ang in [-0.32, 0.0, 0.32]:
		var orb := ColorRect.new()
		orb.size = Vector2(16, 16)
		orb.position = origin - Vector2(8, 8)
		orb.color = Color(1.0, 0.3, 0.45)
		entities.add_child(orb)
		projectiles.append({"node": orb, "pos": origin, "vel": dir.rotated(ang) * 235.0, "life": 3.2})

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
			if int(h["mp"]) >= 10:
				h["mp"] = int(h["mp"]) - 10
				_cast_hero_magic(SD3State.active_idx)
			else:
				_spawn_floating_text("⚠️ MP 부족!", ppos + Vector2(-35, -55), Color(1.0, 0.4, 0.4))
	SD3State.state_changed.emit()

func _cast_hero_magic(hero_idx: int) -> void:
	var h: Dictionary = SD3State.party[hero_idx]
	var hid := str(h["id"])
	var ppos := hero_nodes[hero_idx].position
	var mag := SD3State.get_hero_mag(h)
	if hid == "charlotte":
		for ally in SD3State.party:
			if int(ally["hp"]) > 0:
				ally["hp"] = mini(int(ally["max_hp"]), int(ally["hp"]) + mag + 35)
		SfxManager.play_jackpot()
		_spawn_vfx("frost-nova", ppos, 1.3)
		_spawn_floating_text("✨ 힐 라이트! 전원 회복!", ppos + Vector2(-65, -65), Color(0.45, 1.0, 0.72))
	elif hid == "riesz":
		for ally in SD3State.party:
			ally["atk_buff"] = 18.0
		SfxManager.play_levelup()
		_spawn_vfx("rune-circle", ppos, 1.4)
		_spawn_floating_text("🌬️ 파워 업! 전원 공격력 증가!", ppos + Vector2(-75, -65), Color(1.0, 0.85, 0.35))
	else:
		SfxManager.play_jackpot()
		_spawn_vfx("big-explosion", ppos, 1.6)
		_spawn_floating_text("✨ 정령 마법 폭발! (%d)" % (mag * 2), ppos + Vector2(-65, -65), Color(0.85, 0.55, 1.0))
		for e in enemies.duplicate():
			if is_instance_valid(e) and e.position.distance_to(ppos) < 280.0:
				e.take_damage(mag * 2, ppos)

func _try_special_attack() -> void:
	var h: Dictionary = SD3State.get_active_hero()
	var gauge := float(h.get("special_gauge", 0.0))
	if gauge < 100.0:
		_spawn_floating_text("게이지 부족! (%d/100)" % int(gauge), hero_nodes[SD3State.active_idx].position + Vector2(-50, -55), Color(0.85, 0.85, 0.9))
		return
	var sp_lv := mini(3, int(gauge / 100.0))
	h["special_gauge"] = 0.0
	var tpl: Dictionary = HeroDBScript.get_hero(str(h["id"]))
	var sp_name: String = str(tpl["specials"][sp_lv - 1])
	var ppos := hero_nodes[SD3State.active_idx].position
	var dmg := int(SD3State.get_hero_atk(h) * (2.2 + float(sp_lv) * 0.9))
	SfxManager.play_jackpot()
	_spawn_vfx("big-explosion", ppos + aim_dir * 45.0, 1.3 + float(sp_lv) * 0.35)
	_spawn_vfx("frost-nova", ppos, 1.2 + float(sp_lv) * 0.25)
	_spawn_floating_text("⚡ [%s] %s!! (%d)" % [h["name"], sp_name, dmg], ppos + Vector2(-95, -75), Color(1.0, 0.94, 0.32))
	hitstop_timer = 0.08
	shake_timer = 0.22
	for e in enemies.duplicate():
		if is_instance_valid(e) and e.position.distance_to(ppos) < (190.0 + float(sp_lv) * 45.0):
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

	SD3State.advance_time(delta * 0.008)
	var target_alpha := 0.30 if SD3State.is_night() else 0.0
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
	if dash_timer > 0.0:
		dash_timer -= delta
		pnode.position += dash_vec * (MOVE_SPEED * 2.8) * delta
	elif dir != Vector2.ZERO:
		aim_dir = dir.normalized()
		if Input.is_key_pressed(KEY_SHIFT) and dash_cd <= 0.0:
			dash_timer = 0.14
			dash_vec = aim_dir
			dash_cd = 0.65
			SfxManager.play_slash()
		else:
			pnode.position += dir * MOVE_SPEED * delta
	pnode.position = Vector2(
		clampf(pnode.position.x, 70.0, world_bounds.x - 70.0),
		clampf(pnode.position.y, 85.0, world_bounds.y - 85.0)
	)
	hero_anims[act_i].update_move(dir, delta)

	# Smooth Seamless Open-World Camera Follow!
	camera.position = camera.position.lerp(pnode.position, minf(1.0, delta * 8.0))
	if not in_dungeon:
		_update_overworld_region(pnode.position)
	minimap_ctrl.queue_redraw()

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
		_do_basic_attack(act_i)
		attack_cd = 0.28
	if Input.is_mouse_button_pressed(MOUSE_BUTTON_RIGHT) and attack_cd <= 0.0:
		_try_special_attack()
		attack_cd = 0.4

	# AI Party Members follow & fight nearby enemies!
	for i in range(hero_nodes.size()):
		if i == act_i or int(SD3State.party[i]["hp"]) <= 0:
			continue
		if ai_cd[i] > 0.0:
			ai_cd[i] -= delta
		var anode := hero_nodes[i]
		var target = _find_nearest_enemy(anode.position)
		if target != null and anode.position.distance_to(pnode.position) < 340.0:
			var diff: Vector2 = target.position - anode.position
			if diff.length() > 54.0:
				anode.position += diff.normalized() * 205.0 * delta
				hero_anims[i].update_move(diff.normalized(), delta)
			elif ai_cd[i] <= 0.0:
				ai_cd[i] = 0.95
				var dmg := SD3State.get_hero_atk(SD3State.party[i])
				target.take_damage(dmg, anode.position)
				SD3State.party[i]["special_gauge"] = minf(SD3State.get_max_gauge(SD3State.party[i]), float(SD3State.party[i]["special_gauge"]) + 20.0)
				_spawn_vfx("double-slash", target.position, 0.85)
				_spawn_floating_text("-%d" % dmg, target.position + Vector2(10, -28), Color(0.7, 0.92, 1.0))
				SD3State.state_changed.emit()
		else:
			var dest := pnode.position + Vector2(-60.0 if i == 0 or (act_i == 0 and i == 1) else 60.0, 26.0)
			var dvec := dest - anode.position
			if dvec.length() > 14.0:
				anode.position += dvec.normalized() * 225.0 * delta
				hero_anims[i].update_move(dvec.normalized(), delta)
			else:
				hero_anims[i].update_move(Vector2.ZERO, delta)

	# Dungeon Entrance / Exit Portals!
	for d in dungeon_doors:
		if pnode.position.distance_to(d["pos"]) < 48.0:
			var tgt: String = str(d["target"])
			if tgt == "overworld":
				load_overworld(last_overworld_pos)
			else:
				load_dungeon(tgt)
			return

	# Enemy AI (only aggro when hero is within 460px in open world!)
	for e in enemies:
		if not is_instance_valid(e):
			continue
		if not in_dungeon and e.position.distance_to(pnode.position) > 460.0:
			continue
		var edmg: int = e.step_ai(pnode.position, delta)
		if edmg > 0 and dash_timer <= 0.0:
			_damage_hero(act_i, edmg)

	for i in range(projectiles.size() - 1, -1, -1):
		var pr: Dictionary = projectiles[i]
		pr["life"] -= delta
		pr["pos"] += pr["vel"] * delta
		if is_instance_valid(pr["node"]):
			pr["node"].position = pr["pos"] - Vector2(8, 8)
		if pr["pos"].distance_to(pnode.position - Vector2(0, 24)) < 26.0 and dash_timer <= 0.0:
			_damage_hero(act_i, 16)
			pr["life"] = 0.0
		if pr["life"] <= 0.0:
			if is_instance_valid(pr["node"]):
				pr["node"].queue_free()
			projectiles.remove_at(i)

func _update_overworld_region(p: Vector2) -> void:
	var gx := int(p.x / 1280.0)
	var gy := int(p.y / 720.0)
	var rname := "🏘️ 마나의 성도 마을"
	if gx == 1 and gy == 0:
		rname = "🌲 라비의 요정 숲 (서부)"
	elif gx == 2 and gy == 0:
		rname = "🌲 고대 마나의 숲 (💧동굴 입구)"
	elif gx == 0 and gy == 1:
		rname = "🌿 남부 평원 & 초원"
	elif gx == 1 and gy == 1:
		rname = "🌿 요정 숲 남부 유적지"
	elif gx == 2 and gy == 1:
		rname = "☁️ 신수의 성전 고원 (🔥보스 입구)"
	if rname != current_region_name:
		current_region_name = rname
		region_lbl.text = "  " + rname

func _draw_minimap() -> void:
	var sz := Vector2(180.0, 76.0)
	minimap_ctrl.draw_rect(Rect2(Vector2.ZERO, sz), Color(0.08, 0.12, 0.10, 0.92))
	if in_dungeon:
		minimap_ctrl.draw_rect(Rect2(Vector2(2, 2), sz - Vector2(4, 4)), Color(0.28, 0.45, 0.65, 0.5))
	else:
		# 3x2 sector blocks
		var cols := [
			[Color(0.85, 0.72, 0.35, 0.55), Color(0.22, 0.65, 0.32, 0.55), Color(0.16, 0.52, 0.28, 0.55)],
			[Color(0.32, 0.72, 0.38, 0.55), Color(0.25, 0.55, 0.35, 0.55), Color(0.75, 0.62, 0.45, 0.55)],
		]
		for gy in range(2):
			for gx in range(3):
				minimap_ctrl.draw_rect(Rect2(gx * 60.0 + 1.0, gy * 38.0 + 1.0, 58.0, 36.0), cols[gy][gx])
	var sx := sz.x / world_bounds.x
	var sy := sz.y / world_bounds.y
	# Dungeon doors
	for d in dungeon_doors:
		var dp: Vector2 = d["pos"]
		var dc := Color(0.35, 0.85, 1.0) if str(d["target"]) == "cave" else Color(1.0, 0.3, 0.3)
		minimap_ctrl.draw_circle(Vector2(dp.x * sx, dp.y * sy), 4.0, dc)
	# Enemies
	for e in enemies:
		if is_instance_valid(e):
			minimap_ctrl.draw_circle(Vector2(e.position.x * sx, e.position.y * sy), 2.2, Color(1.0, 0.35, 0.35))
	# Active Hero dot
	if not hero_nodes.is_empty():
		var hp_pos := hero_nodes[SD3State.active_idx].position
		minimap_ctrl.draw_circle(Vector2(hp_pos.x * sx, hp_pos.y * sy), 4.2, Color(1.0, 0.96, 0.25))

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

func _do_basic_attack(hero_idx: int) -> void:
	SfxManager.play_slash()
	hero_anims[hero_idx].play_attack(aim_dir)
	var pnode := hero_nodes[hero_idx]
	var slash_pos := pnode.position + Vector2(0, -28) + aim_dir * 58.0
	var vfx := _spawn_vfx("double-slash", slash_pos, 1.25)
	vfx.rotation = aim_dir.angle()
	var h: Dictionary = SD3State.party[hero_idx]
	var atk := SD3State.get_hero_atk(h)
	var hit_any := false
	for e in enemies.duplicate():
		if is_instance_valid(e) and e.position.distance_to(slash_pos) <= (120.0 if e.is_boss else 98.0):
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

func _damage_hero(hero_idx: int, dmg: int) -> void:
	var h: Dictionary = SD3State.party[hero_idx]
	h["hp"] = maxi(0, int(h["hp"]) - dmg)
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
			SD3State.log_message.emit("💀 파티 전멸! 마나의 여신상 축복으로 마을 광장에서 부활했습니다.")
			load_overworld(Vector2(640, 500))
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
