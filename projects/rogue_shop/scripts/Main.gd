extends Node

const SCENES := {
	"shop": "res://scenes/ShopScene.tscn",
	"workshop": "res://scenes/WorkshopScene.tscn",
	"dungeon": "res://scenes/DungeonScene.tscn",
}

@onready var container: Node = $SceneContainer
@onready var hud_layer: CanvasLayer = $HUD
@onready var hbox: HBoxContainer = $HUD/TopBar/HBox
@onready var stats_label: Label = $HUD/TopBar/HBox/StatsLabel
@onready var btn_shop: Button = $HUD/TopBar/HBox/BtnShop
@onready var btn_workshop: Button = $HUD/TopBar/HBox/BtnWorkshop
@onready var btn_dungeon: Button = $HUD/TopBar/HBox/BtnDungeon

var current_scene: Node = null
var title_overlay: PanelContainer = null
var btn_mute: Button = null

func _ready() -> void:
	btn_shop.pressed.connect(func(): switch_scene("shop"))
	btn_workshop.pressed.connect(func(): switch_scene("workshop"))
	btn_dungeon.pressed.connect(func(): switch_scene("dungeon"))

	btn_mute = Button.new()
	btn_mute.text = " 🔊 "
	btn_mute.pressed.connect(func():
		var is_muted := SfxManager.toggle_mute()
		btn_mute.text = " 🔇 " if is_muted else " 🔊 "
	)
	hbox.add_child(btn_mute)

	EventBus.scene_requested.connect(switch_scene)
	EventBus.gold_changed.connect(func(_v): _refresh_hud())
	EventBus.day_changed.connect(func(_v): _refresh_hud())
	EventBus.craft_skill_changed.connect(func(_lv, _xp): _refresh_hud())
	EventBus.inventory_changed.connect(_refresh_hud)

	if SaveSystem.has_save():
		SaveSystem.load_game()
	_refresh_hud()
	switch_scene("shop")
	_build_title_overlay()

func _build_title_overlay() -> void:
	title_overlay = PanelContainer.new()
	title_overlay.set_anchors_preset(Control.PRESET_FULL_RECT)
	var style := StyleBoxFlat.new()
	style.bg_color = Color(0.06, 0.05, 0.09, 0.88)
	title_overlay.add_theme_stylebox_override("panel", style)
	hud_layer.add_child(title_overlay)

	var center := CenterContainer.new()
	center.set_anchors_preset(Control.PRESET_FULL_RECT)
	title_overlay.add_child(center)

	var card := PanelContainer.new()
	var card_style := StyleBoxFlat.new()
	card_style.bg_color = Color(0.11, 0.09, 0.14, 0.96)
	card_style.border_color = Color(0.95, 0.80, 0.35)
	card_style.set_border_width_all(3)
	card_style.set_corner_radius_all(12)
	card_style.set_content_margin_all(28)
	card.add_theme_stylebox_override("panel", card_style)
	center.add_child(card)

	var vbox := VBoxContainer.new()
	vbox.add_theme_constant_override("separation", 14)
	card.add_child(vbox)

	var title := Label.new()
	title.text = "⚔️ 은퇴한 전설의 용사: 성검과 미궁의 만물상 ⚔️"
	title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	title.add_theme_font_size_override("font_size", 26)
	title.add_theme_color_override("font_color", Color(1.0, 0.92, 0.45))
	vbox.add_child(title)

	var sub := Label.new()
	sub.text = "하데스 방 돌파 × 성검전설 2 링커맨드·100% 차지 × 성검전설 3 빛/어둠 전직·파티 × 풍래의 시렌 감정·합성"
	sub.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	sub.add_theme_color_override("font_color", Color(0.85, 0.88, 0.95))
	vbox.add_child(sub)

	var sep := HSeparator.new()
	vbox.add_child(sep)

	var btn_start := Button.new()
	btn_start.text = "▶ 이어하기 (Day %d / %dG)" % [GameState.day, GameState.gold] if SaveSystem.has_save() else "▶ 모험 시작하기"
	btn_start.custom_minimum_size = Vector2(360, 44)
	btn_start.pressed.connect(func():
		SfxManager.play_levelup()
		title_overlay.visible = false
	)
	vbox.add_child(btn_start)

	var btn_new := Button.new()
	btn_new.text = "🆕 새 게임 시작 (초기화)"
	btn_new.custom_minimum_size = Vector2(360, 38)
	btn_new.pressed.connect(func():
		GameState.reset_new_game()
		SaveSystem.save_game()
		SfxManager.play_capture()
		switch_scene("shop")
		_refresh_hud()
		title_overlay.visible = false
	)
	vbox.add_child(btn_new)

	var hint := Label.new()
	hint.text = "조작: WASD 이동 | Space/좌클릭(꾹=100% 회전베기) | Q/우클릭 마법진 | Shift 대시 | Tab 링커맨드 | E 포획"
	hint.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	hint.add_theme_color_override("font_color", Color(0.68, 0.74, 0.82))
	vbox.add_child(hint)

func switch_scene(scene_key: String) -> void:
	if not SCENES.has(scene_key):
		return
	if current_scene:
		current_scene.queue_free()
		current_scene = null
	var packed: PackedScene = load(SCENES[scene_key])
	if packed:
		current_scene = packed.instantiate()
		container.add_child(current_scene)

func _refresh_hud() -> void:
	stats_label.text = "Day %d | 💰%dG | Lv.%d | %s | 🐾파티 %d/2 | 🏺%d" % [
		GameState.day, GameState.gold, GameState.craft_level,
		GameState.get_hero_class_label(), GameState.party_companions.size(),
		GameState.unidentified_pots.size()
	]
