extends Node

const HeroDBScript := preload("res://scripts/data/HeroDB.gd")
const WorldScript := preload("res://scripts/world/SD3World.gd")
const PartySelectScript := preload("res://scripts/ui/PartySelectOverlay.gd")

@onready var world_container: Node = $WorldContainer
@onready var top_info: Label = $HUD/TopBar/HBox/InfoLabel
@onready var btn_town: Button = $HUD/TopBar/HBox/BtnTown
@onready var btn_forest: Button = $HUD/TopBar/HBox/BtnForest
@onready var btn_cave: Button = $HUD/TopBar/HBox/BtnCave
@onready var btn_boss: Button = $HUD/TopBar/HBox/BtnBoss
@onready var party_hbox: HBoxContainer = $HUD/BottomHUD/PartyHBox
@onready var log_label: Label = $HUD/LogBar/LogLabel
@onready var hud_layer: CanvasLayer = $HUD

var world: Node2D
var party_select: PanelContainer
var hero_stat_lbl: Label
var skill_bar_lbl: Label

func _ready() -> void:
	world = Node2D.new()
	world.set_script(WorldScript)
	world_container.add_child(world)

	btn_town.pressed.connect(func(): SD3State.zone_requested.emit("town"))
	btn_forest.pressed.connect(func(): SD3State.zone_requested.emit("forest"))
	btn_cave.pressed.connect(func(): SD3State.zone_requested.emit("cave"))
	btn_boss.pressed.connect(func(): SD3State.zone_requested.emit("boss"))

	var p1 := PanelContainer.new()
	p1.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	hero_stat_lbl = Label.new()
	hero_stat_lbl.add_theme_color_override("font_color", Color(1.0, 0.94, 0.45))
	p1.add_child(hero_stat_lbl)
	party_hbox.add_child(p1)

	var p2 := PanelContainer.new()
	p2.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	p2.size_flags_stretch_ratio = 1.6
	skill_bar_lbl = Label.new()
	skill_bar_lbl.add_theme_color_override("font_color", Color(0.75, 0.94, 1.0))
	p2.add_child(skill_bar_lbl)
	party_hbox.add_child(p2)

	party_select = PanelContainer.new()
	party_select.set_script(PartySelectScript)
	party_select.party_confirmed.connect(func(ids: Array[String]):
		SD3State.init_party(ids)
		world.rebuild_party_nodes()
		world.load_overworld(Vector2.ZERO)
		_refresh_hud()
	)
	hud_layer.add_child(party_select)

	SD3State.state_changed.connect(_refresh_hud)
	SD3State.log_message.connect(func(m: String): log_label.text = m)
	_refresh_hud()

func _refresh_hud() -> void:
	var dinfo: Dictionary = HeroDBScript.DAYS[SD3State.day_of_week]
	var tod := "🌙 밤" if SD3State.is_night() else "☀️ 낮"
	top_info.text = "%s | %s | 💰 %d Luc | 🌱씨앗:%d | ???씨앗:%d" % [
		tod, dinfo["name"], SD3State.luc,
		int(SD3State.inventory.get("item_seed", 0)), int(SD3State.inventory.get("mystery_seed", 0))
	]
	var h: Dictionary = SD3State.get_active_hero()
	var tpl: Dictionary = HeroDBScript.get_hero(str(h["id"]))
	var sk: Dictionary = tpl["skills"]
	var pt := " [스탯+%d!]" % int(h["stat_points"]) if int(h["stat_points"]) > 0 else ""
	var beast := " 🐺야수화!" if (str(h["id"]) == "kevin" and SD3State.is_night()) else ""
	hero_stat_lbl.text = "⚔️ %s (%s) Lv.%d%s%s\n❤️HP %d/%d | 💙MP %d/%d | ⚡게이지 %d%%" % [
		h["name"], h["class_name"], int(h["level"]), pt, beast,
		int(h["hp"]), int(h["max_hp"]), int(h["mp"]), int(h["max_mp"]), int(float(h["special_gauge"]))
	]
	var q_st := "준비" if SD3State.cd_ranged <= 0.0 else "%.1fs" % SD3State.cd_ranged
	var sh_st := "준비" if SD3State.cd_dash <= 0.0 else "%.1fs" % SD3State.cd_dash
	var e_st := "준비" if SD3State.cd_aoe <= 0.0 else "%.1fs" % SD3State.cd_aoe
	var r_st := "🔥MAX!" if float(h["special_gauge"]) >= 100.0 else "%d%%" % int(float(h["special_gauge"]))
	skill_bar_lbl.text = "[Space] 평타  |  [Q] %s(%s)  |  [Shift] %s(%s)\n[E/우클릭] %s(%s)  |  [R] %s(%s)  |  [F] 상호작용  |  [Tab] 링커맨드" % [
		sk["ranged"], q_st, sk["dash"], sh_st, sk["aoe"], e_st, sk["ult"], r_st
	]
