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
var party_cards: Array[Label] = []

func _ready() -> void:
	world = Node2D.new()
	world.set_script(WorldScript)
	world_container.add_child(world)

	btn_town.pressed.connect(func(): SD3State.zone_requested.emit("town"))
	btn_forest.pressed.connect(func(): SD3State.zone_requested.emit("forest"))
	btn_cave.pressed.connect(func(): SD3State.zone_requested.emit("cave"))
	btn_boss.pressed.connect(func(): SD3State.zone_requested.emit("boss"))

	# Build 3 classic Seiken Densetsu 3 bottom party status cards
	for i in range(3):
		var pnl := PanelContainer.new()
		pnl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		var lbl := Label.new()
		lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		pnl.add_child(lbl)
		party_hbox.add_child(pnl)
		party_cards.append(lbl)

	# 6-Hero -> 3-Party Selection Screen on launch!
	party_select = PanelContainer.new()
	party_select.set_script(PartySelectScript)
	party_select.party_confirmed.connect(func(ids: Array[String]):
		SD3State.init_party(ids)
		world.rebuild_party_nodes()
		world.load_overworld(Vector2(640, 500))
		_refresh_hud()
	)
	hud_layer.add_child(party_select)

	SD3State.state_changed.connect(_refresh_hud)
	SD3State.log_message.connect(func(m: String): log_label.text = m)
	_refresh_hud()

func _refresh_hud() -> void:
	var dinfo: Dictionary = HeroDBScript.DAYS[SD3State.day_of_week]
	var tod := "🌙 밤" if SD3State.is_night() else "☀️ 낮"
	top_info.text = "%s | %s (%s) | 💰 %d Luc | 🌱씨앗:%d | ???씨앗:%d" % [
		tod, dinfo["name"], dinfo["spirit"], SD3State.luc,
		int(SD3State.inventory.get("item_seed", 0)), int(SD3State.inventory.get("mystery_seed", 0))
	]
	for i in range(mini(3, SD3State.party.size())):
		var h: Dictionary = SD3State.party[i]
		var act := "▶ " if i == SD3State.active_idx else ""
		var pt := " [스탯+%d!]" % int(h["stat_points"]) if int(h["stat_points"]) > 0 else ""
		var beast := " 🐺야수화!" if (str(h["id"]) == "kevin" and SD3State.is_night()) else ""
		var g_pct := int(float(h["special_gauge"]))
		var g_max := int(SD3State.get_max_gauge(h))
		party_cards[i].text = "%s[%d] %s (%s) Lv.%d%s%s\n❤️HP %d/%d | 💙MP %d/%d | ⚡필살기 %d/%d" % [
			act, i + 1, h["name"], h["class_name"], int(h["level"]), pt, beast,
			int(h["hp"]), int(h["max_hp"]), int(h["mp"]), int(h["max_mp"]), g_pct, g_max
		]
		party_cards[i].add_theme_color_override("font_color", Color(1.0, 0.94, 0.45) if i == SD3State.active_idx else Color(0.9, 0.93, 0.98))
