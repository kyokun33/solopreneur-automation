extends Node2D

const Loader := preload("res://scripts/core/AssetLoader.gd")
const PixelFxScript := preload("res://scripts/vfx/PixelFxPlayer.gd")
const AmbientScript := preload("res://scripts/vfx/AmbientWorldFX.gd")
const ItemDBScript := preload("res://scripts/data/ItemDB.gd")
const RecipeDBScript := preload("res://scripts/data/RecipeDB.gd")

@onready var bg_sprite: Sprite2D = $BgSprite
@onready var world: Node2D = $World
@onready var mat_label: Label = $HUD/BottomBar/LeftPanel/VBox/MatLabel
@onready var recipe_list: VBoxContainer = $HUD/BottomBar/LeftPanel/VBox/Scroll/RecipeList
@onready var monster_list: VBoxContainer = $HUD/BottomBar/RightPanel/VBox/Scroll/MonsterList
@onready var status_label: Label = $HUD/BottomBar/RightPanel/VBox/StatusLabel

func _ready() -> void:
	bg_sprite.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	bg_sprite.texture = Loader.load_tex("res://assets/bg/workshop_bg.png")

	var ambient := Node2D.new()
	ambient.set_script(AmbientScript)
	ambient.setup("workshop")
	add_child(ambient)

	var fire := AnimatedSprite2D.new()
	fire.set_script(PixelFxScript)
	fire.set("fx_name", "campfire")
	fire.position = Vector2(145, 290)
	fire.scale = Vector2(1.4, 1.4)
	world.add_child(fire)

	EventBus.inventory_changed.connect(_refresh_all)
	EventBus.craft_skill_changed.connect(func(_lv, _xp): _refresh_all())
	EventBus.gold_changed.connect(func(_v): _refresh_all())
	_refresh_all()

func _refresh_all() -> void:
	var m := GameState.materials
	mat_label.text = "점액 %d | 날개 %d | 뼈 %d | 철광석 %d | 보스핵 %d  |  제작 Lv.%d (%d/%d)" % [
		int(m.get("slime_gel", 0)), int(m.get("bat_wing", 0)), int(m.get("bone_shard", 0)),
		int(m.get("iron_ore", 0)), int(m.get("boss_core", 0)),
		GameState.craft_level, GameState.craft_xp, GameState.craft_level * 80
	]

	# === LEFT PANEL: Shiren Appraisal + Synthesis Cauldron + Crafting ===
	for c in recipe_list.get_children():
		c.queue_free()

	# 1) Shiren Unidentified Pots Appraisal
	if not GameState.unidentified_pots.is_empty():
		var pot_btn := Button.new()
		pot_btn.text = "🏺 [시렌 감정] 미확인 항아리 감정하기! (보유 %d개 — 대박 찬스!)" % GameState.unidentified_pots.size()
		pot_btn.add_theme_color_override("font_color", Color(1.0, 0.92, 0.35))
		pot_btn.pressed.connect(func():
			var msg := GameState.appraise_pot(0)
			if msg != "":
				status_label.text = msg
		)
		recipe_list.add_child(pot_btn)

	# 2) Shiren Synthesis Cauldron
	var syn_hdr := Label.new()
	syn_hdr.text = "── 🔥 합성의 솥 (아이템+아이템 합성) ──"
	syn_hdr.add_theme_color_override("font_color", Color(1.0, 0.72, 0.35))
	recipe_list.add_child(syn_hdr)
	for sr in ItemDBScript.SYNTHESIS_RECIPES:
		var sbtn := Button.new()
		sbtn.text = "⚗️ %s (%s)" % [sr["name"], sr["desc"]]
		sbtn.disabled = not GameState.can_synthesize(sr)
		var syn_ref: Dictionary = sr
		sbtn.pressed.connect(func():
			if GameState.synthesize_item(syn_ref):
				SfxManager.play_jackpot()
				status_label.text = "⚗️ 합성 대성공! '%s' 완성!" % syn_ref["name"]
		)
		recipe_list.add_child(sbtn)

	# 3) Standard Crafting Recipes
	var craft_hdr := Label.new()
	craft_hdr.text = "── ⚒️ 기본 장비/물약 제작 ──"
	craft_hdr.add_theme_color_override("font_color", Color(0.72, 0.88, 1.0))
	recipe_list.add_child(craft_hdr)
	for r in RecipeDBScript.RECIPES:
		var btn := Button.new()
		var good_info: Dictionary = ItemDBScript.GOODS.get(r["id"], {})
		var cost_txt := ""
		for k in r["cost"].keys():
			cost_txt += "%s×%d " % [ItemDBScript.MATERIALS[k]["name"], int(r["cost"][k])]
		var locked := GameState.craft_level < int(r["req_lv"])
		if locked:
			btn.text = "🔒 [Lv.%d] %s (%dG)" % [r["req_lv"], r["name"], int(good_info.get("price", 0))]
			btn.disabled = true
		else:
			btn.text = "⚒️ %s (%s) -> %dG [보유:%d]" % [
				r["name"], cost_txt.strip_edges(), int(good_info.get("price", 0)),
				int(GameState.inventory_goods.get(r["id"], 0))
			]
			btn.disabled = not GameState.can_craft(r)
			var r_ref: Dictionary = r
			btn.pressed.connect(func():
				if GameState.craft_item(r_ref):
					SfxManager.play_coin()
					status_label.text = "✅ '%s' 제작 완료! 상점 진열 또는 던전 링커맨드 사용 가능." % r_ref["name"]
			)
		recipe_list.add_child(btn)

	# === RIGHT PANEL: Seiken 3 Class Change + Light/Dark Training + Party Deploy ===
	for c in monster_list.get_children():
		c.queue_free()
	for child in world.get_children():
		if child.has_meta("pen_mon"):
			child.queue_free()

	# 1) Hero Light / Dark Class Change (Seiken Densetsu 3!)
	var cls_hdr := Label.new()
	cls_hdr.text = "── ⚔️ 주인공 전직 (%s) ──" % GameState.get_hero_class_label()
	cls_hdr.add_theme_color_override("font_color", Color(1.0, 0.9, 0.45))
	monster_list.add_child(cls_hdr)
	if GameState.hero_class == "none":
		var hbox := HBoxContainer.new()
		var btn_l := Button.new()
		btn_l.text = "☀️ 빛의 성기사 (250G: HP+40/치유강화)"
		btn_l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		btn_l.disabled = GameState.gold < 250
		btn_l.pressed.connect(func():
			if GameState.set_hero_class("light"):
				status_label.text = "☀️ [빛의 성기사]로 전직 완료! HP +40 & 피해감소!"
		)
		var btn_d := Button.new()
		btn_d.text = "🌙 암흑 사냥꾼 (250G: ATK+10/흡혈)"
		btn_d.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		btn_d.disabled = GameState.gold < 250
		btn_d.pressed.connect(func():
			if GameState.set_hero_class("dark"):
				status_label.text = "🌙 [암흑 마왕사냥꾼]으로 전직 완료! ATK +10 & 회전베기 흡혈!"
		)
		hbox.add_child(btn_l)
		hbox.add_child(btn_d)
		monster_list.add_child(hbox)

	# 2) Active Dungeon Party (Max 2)
	var party_hdr := Label.new()
	party_hdr.text = "── 🛡️ 던전 동행 파티 (%d / 2) ──" % GameState.party_companions.size()
	party_hdr.add_theme_color_override("font_color", Color(0.55, 0.92, 1.0))
	monster_list.add_child(party_hdr)
	for i in range(GameState.party_companions.size()):
		var pc: Dictionary = GameState.party_companions[i]
		var pbtn := Button.new()
		pbtn.text = "⚔️ [출격중] %s (ATK %d) — 클릭 시 상점보관소로 복귀" % [pc["name"], int(pc.get("atk", 14))]
		var pidx := i
		pbtn.pressed.connect(func():
			GameState.recall_companion_from_party(pidx)
			status_label.text = "📦 동료를 상점 보관소로 이동했습니다."
		)
		monster_list.add_child(pbtn)

	for i in range(GameState.companion_stock.size()):
		var cs: Dictionary = GameState.companion_stock[i]
		var dbtn := Button.new()
		dbtn.text = "+ 🛡️ '%s' 던전 파티로 편성! (ATK %d)" % [cs["name"], int(cs.get("atk", 14))]
		dbtn.disabled = GameState.party_companions.size() >= 2
		var cidx := i
		dbtn.pressed.connect(func():
			if GameState.deploy_companion_to_party(cidx):
				SfxManager.play_capture()
				status_label.text = "⚔️ '%s' 던전 파티 합류! 던전에서 함께 싸웁니다!" % cs["name"]
		)
		monster_list.add_child(dbtn)

	# 3) Captured Monsters -> Light / Dark Training
	var cap_hdr := Label.new()
	cap_hdr.text = "── 🐾 생포 마물 빛/어둠 훈련 (%d마리) ──" % GameState.captured_monsters.size()
	monster_list.add_child(cap_hdr)
	if GameState.captured_monsters.is_empty():
		var empty_lbl := Label.new()
		empty_lbl.text = "포획한 몬스터가 없습니다. (던전에서 E키로 생포)"
		monster_list.add_child(empty_lbl)
	else:
		for i in range(GameState.captured_monsters.size()):
			var mon: Dictionary = GameState.captured_monsters[i]
			if i < 4:
				var pen_spr := AnimatedSprite2D.new()
				pen_spr.set_script(PixelFxScript)
				pen_spr.set("fx_name", str(mon.get("id", "slime")))
				pen_spr.set_meta("pen_mon", true)
				pen_spr.position = Vector2(770 + i * 110, 275)
				pen_spr.scale = Vector2(1.5, 1.5)
				world.add_child(pen_spr)
			var row := HBoxContainer.new()
			var b_light := Button.new()
			b_light.text = "☀️ %s 빛 훈련 (치유)" % mon["name"]
			b_light.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			var idx := i
			b_light.pressed.connect(func():
				var comp := GameState.train_captured_monster(idx, "light")
				if not comp.is_empty():
					SfxManager.play_levelup()
					status_label.text = "☀️ '%s' 완성! (%dG 판매 또는 파티 편성)" % [comp["name"], comp["price"]]
			)
			var b_dark := Button.new()
			b_dark.text = "🌙 %s 어둠 훈련 (폭딜)" % mon["name"]
			b_dark.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			b_dark.pressed.connect(func():
				var comp := GameState.train_captured_monster(idx, "dark")
				if not comp.is_empty():
					SfxManager.play_levelup()
					status_label.text = "🌙 '%s' 완성! (%dG 판매 또는 파티 편성)" % [comp["name"], comp["price"]]
			)
			row.add_child(b_light)
			row.add_child(b_dark)
			monster_list.add_child(row)
