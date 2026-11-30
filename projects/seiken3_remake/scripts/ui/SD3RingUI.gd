extends Node2D
class_name SD3RingUI

signal command_selected(cmd_id: String)
signal closed

const COMMANDS := [
	{"id": "candy", "icon": "🍬", "title": "사탕", "desc": "현재 영웅 HP +50 회복", "col": Color(0.95, 0.42, 0.45)},
	{"id": "chocolate", "icon": "🍫", "title": "초콜릿", "desc": "현재 영웅 HP +140 회복", "col": Color(0.85, 0.55, 0.25)},
	{"id": "walnut", "icon": "🌰", "title": "마법의 호두", "desc": "현재 영웅 MP +30 회복", "col": Color(0.42, 0.72, 1.0)},
	{"id": "cup_of_wishes", "icon": "🏆", "title": "천사의 성배", "desc": "쓰러진 동료 부활", "col": Color(1.0, 0.92, 0.35)},
	{"id": "magic", "icon": "✨", "title": "정령 마법 / 힐", "desc": "MP 10 소모 — 고유 마법 시전!", "col": Color(0.75, 0.48, 1.0)},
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
	z_index = 95
	title_label = Label.new()
	title_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	title_label.size = Vector2(280, 26)
	title_label.add_theme_color_override("font_color", Color(1.0, 0.95, 0.55))
	add_child(title_label)

	desc_label = Label.new()
	desc_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	desc_label.size = Vector2(340, 24)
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

func open_at(pos: Vector2) -> void:
	center_pos = pos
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
	var extra := ""
	if cmd["id"] != "magic":
		extra = " [보유:%d]" % int(SD3State.inventory.get(cmd["id"], 0))
	else:
		var h: Dictionary = SD3State.get_active_hero()
		extra = " [MP:%d]" % int(h.get("mp", 0))
	title_label.text = "◀ %s %s%s ▶" % [cmd["icon"], cmd["title"], extra]
	desc_label.text = "%s | [A/D] 회전 [Space] 사용 [Tab] 닫기" % cmd["desc"]
	title_label.position = center_pos + Vector2(-140, -135)
	desc_label.position = center_pos + Vector2(-170, 96)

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
	draw_circle(center_pos, open_radius + 32.0, Color(0.05, 0.06, 0.12, 0.56))
	draw_arc(center_pos, open_radius, 0.0, TAU, 48, Color(0.95, 0.85, 0.45, 0.72), 2.5)
	for i in range(COMMANDS.size()):
		var cmd: Dictionary = COMMANDS[i]
		var ang := spin_angle + float(i) * (TAU / float(COMMANDS.size())) - PI * 0.5
		var pos := center_pos + Vector2(cos(ang), sin(ang)) * open_radius
		var is_sel := (i == selected_idx)
		var r := 24.0 if is_sel else 18.0
		draw_circle(pos, r, cmd["col"] if is_sel else Color(0.16, 0.18, 0.26, 0.92))
		draw_arc(pos, r, 0.0, TAU, 24, Color(1.0, 0.96, 0.55) if is_sel else Color(0.55, 0.6, 0.72), 2.5 if is_sel else 1.5)
