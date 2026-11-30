extends Node2D
class_name RingCommandUI

## Seiken Densetsu 2 (Secret of Mana) Iconic Ring Command Menu!
## Press Tab in dungeon to freeze time & spin commands around the hero.

signal command_selected(cmd_id: String)
signal closed

const COMMANDS := [
	{"id": "hp_potion", "icon": "🧪", "title": "체력 물약", "desc": "HP +45 회복", "col": Color(0.95, 0.32, 0.38)},
	{"id": "elixir", "icon": "✨", "title": "성수 엘릭서", "desc": "HP 100% 완전회복", "col": Color(0.35, 0.95, 0.72)},
	{"id": "rage_potion", "icon": "🔥", "title": "광폭 영약", "desc": "12초간 공격력 1.6배", "col": Color(1.0, 0.58, 0.18)},
	{"id": "party_burst", "icon": "🐾", "title": "동료 돌격!", "desc": "파티 동료 전원 필살기", "col": Color(0.55, 0.72, 1.0)},
	{"id": "escape_scroll", "icon": "📜", "title": "귀환 두루마리", "desc": "전리품 100% 안전귀환", "col": Color(0.98, 0.88, 0.32)},
]

var is_open: bool = false
var selected_idx: int = 0
var spin_angle: float = 0.0
var target_angle: float = 0.0
var open_radius: float = 0.0
var center_pos: Vector2 = Vector2(640, 360)

var title_label: Label
var desc_label: Label
var icon_labels: Array[Label] = []

func _ready() -> void:
	visible = false
	z_index = 90

	title_label = Label.new()
	title_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	title_label.size = Vector2(260, 28)
	title_label.add_theme_color_override("font_color", Color(1.0, 0.95, 0.55))
	add_child(title_label)

	desc_label = Label.new()
	desc_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	desc_label.size = Vector2(300, 24)
	desc_label.add_theme_color_override("font_color", Color(0.92, 0.94, 0.98))
	add_child(desc_label)

	for cmd in COMMANDS:
		var lbl := Label.new()
		lbl.text = cmd["icon"]
		lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		lbl.size = Vector2(40, 40)
		add_child(lbl)
		icon_labels.append(lbl)

func open_at(world_pos: Vector2) -> void:
	center_pos = world_pos
	is_open = true
	visible = true
	open_radius = 12.0
	_update_labels()
	SfxManager.play_ring_tick()

func close_ring() -> void:
	is_open = false
	visible = false
	closed.emit()

func rotate_selection(step: int) -> void:
	selected_idx = (selected_idx + step + COMMANDS.size()) % COMMANDS.size()
	target_angle = -float(selected_idx) * (TAU / float(COMMANDS.size()))
	SfxManager.play_ring_tick()
	_update_labels()

func confirm_selection() -> void:
	var cid: String = COMMANDS[selected_idx]["id"]
	close_ring()
	command_selected.emit(cid)

func _update_labels() -> void:
	var cmd: Dictionary = COMMANDS[selected_idx]
	var count_str := ""
	if cmd["id"] in ["hp_potion", "elixir", "rage_potion", "escape_scroll"]:
		var cnt := int(GameState.inventory_goods.get(cmd["id"], 0))
		count_str = " [보유: %d]" % cnt
	elif cmd["id"] == "party_burst":
		count_str = " [동료: %d명]" % GameState.party_companions.size()
	title_label.text = "◀ %s %s%s ▶" % [cmd["icon"], cmd["title"], count_str]
	desc_label.text = "%s  |  [A/D] 회전  [Space] 사용  [Tab] 닫기" % cmd["desc"]
	title_label.position = center_pos + Vector2(-130, -138)
	desc_label.position = center_pos + Vector2(-150, 96)

func _process(delta: float) -> void:
	if not is_open:
		return
	open_radius = lerpf(open_radius, 76.0, minf(1.0, delta * 14.0))
	spin_angle = lerp_angle(spin_angle, target_angle, minf(1.0, delta * 14.0))
	for i in range(COMMANDS.size()):
		var ang := spin_angle + float(i) * (TAU / float(COMMANDS.size())) - PI * 0.5
		var pos := center_pos + Vector2(cos(ang), sin(ang)) * open_radius
		icon_labels[i].position = pos - Vector2(20, 20)
	queue_redraw()

func _draw() -> void:
	if not is_open:
		return
	# Soft dark backdrop ring
	draw_circle(center_pos, open_radius + 32.0, Color(0.05, 0.06, 0.12, 0.52))
	draw_arc(center_pos, open_radius, 0.0, TAU, 48, Color(0.95, 0.85, 0.45, 0.65), 2.5)
	for i in range(COMMANDS.size()):
		var cmd: Dictionary = COMMANDS[i]
		var ang := spin_angle + float(i) * (TAU / float(COMMANDS.size())) - PI * 0.5
		var pos := center_pos + Vector2(cos(ang), sin(ang)) * open_radius
		var is_sel := (i == selected_idx)
		var r := 24.0 if is_sel else 18.0
		draw_circle(pos, r, cmd["col"] if is_sel else Color(0.16, 0.18, 0.26, 0.92))
		draw_arc(pos, r, 0.0, TAU, 24, Color(1.0, 0.96, 0.55) if is_sel else Color(0.55, 0.6, 0.72), 2.5 if is_sel else 1.5)
