extends PanelContainer
class_name PartySelectOverlay

const HeroDBScript := preload("res://scripts/data/HeroDB.gd")

signal party_confirmed(hero_ids: Array[String])

var selected_ids: Array[String] = ["duran", "angela", "charlotte"]
var status_lbl: Label
var btn_start: Button
var hero_buttons: Dictionary = {}

func _ready() -> void:
	set_anchors_preset(Control.PRESET_FULL_RECT)
	var bg := StyleBoxFlat.new()
	bg.bg_color = Color(0.05, 0.06, 0.11, 0.94)
	add_theme_stylebox_override("panel", bg)

	var margin := MarginContainer.new()
	margin.set_anchors_preset(Control.PRESET_FULL_RECT)
	margin.add_theme_constant_override("margin_left", 40)
	margin.add_theme_constant_override("margin_right", 40)
	margin.add_theme_constant_override("margin_top", 26)
	margin.add_theme_constant_override("margin_bottom", 26)
	add_child(margin)

	var vbox := VBoxContainer.new()
	vbox.add_theme_constant_override("separation", 12)
	margin.add_child(vbox)

	var title := Label.new()
	title.text = "⚔️ 성검전설 3 리메이크 — 6명의 주인공 중 3인 파티를 선택하세요! ⚔️"
	title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	title.add_theme_font_size_override("font_size", 24)
	title.add_theme_color_override("font_color", Color(1.0, 0.92, 0.45))
	vbox.add_child(title)

	var sub := Label.new()
	sub.text = "중세 판타지 리디자인 | 실시간 3인 캐릭터 전환(1/2/3/C) · 필살기 Lv.1~3 · 링커맨드(Tab) · 낮/밤·요일 · 빛/어둠 2차 전직 · 보물상자 룰렛"
	sub.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	sub.add_theme_color_override("font_color", Color(0.78, 0.86, 0.96))
	vbox.add_child(sub)

	var grid := GridContainer.new()
	grid.columns = 3
	grid.add_theme_constant_override("h_separation", 14)
	grid.add_theme_constant_override("v_separation", 14)
	grid.size_flags_vertical = Control.SIZE_EXPAND_FILL
	vbox.add_child(grid)

	for h in HeroDBScript.HEROES:
		var hid: String = str(h["id"])
		var btn := Button.new()
		btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		btn.size_flags_vertical = Control.SIZE_EXPAND_FILL
		btn.alignment = HORIZONTAL_ALIGNMENT_LEFT
		var cls: Dictionary = h["classes"]
		btn.text = "【%s】 (%s | %s)\n%s\n빛: %s / 어둠: %s" % [
			h["name"], h["title"], h["weapon"], h["desc"], cls["L"], cls["D"]
		]
		btn.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		btn.pressed.connect(func(): _toggle_hero(hid))
		grid.add_child(btn)
		hero_buttons[hid] = btn

	var bottom := HBoxContainer.new()
	bottom.add_theme_constant_override("separation", 18)
	vbox.add_child(bottom)

	status_lbl = Label.new()
	status_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	status_lbl.add_theme_font_size_override("font_size", 16)
	status_lbl.add_theme_color_override("font_color", Color(0.55, 1.0, 0.72))
	bottom.add_child(status_lbl)

	btn_start = Button.new()
	btn_start.text = "⚔️ 선택한 3인 파티로 모험 시작!"
	btn_start.custom_minimum_size = Vector2(300, 48)
	btn_start.pressed.connect(func():
		if selected_ids.size() == 3:
			SfxManager.play_jackpot()
			party_confirmed.emit(selected_ids.duplicate())
			visible = false
	)
	bottom.add_child(btn_start)
	_refresh()

func _toggle_hero(hid: String) -> void:
	SfxManager.play_ring_tick()
	if hid in selected_ids:
		selected_ids.erase(hid)
	elif selected_ids.size() < 3:
		selected_ids.append(hid)
	_refresh()

func _refresh() -> void:
	for hid in hero_buttons.keys():
		var btn: Button = hero_buttons[hid]
		var idx := selected_ids.find(hid)
		if idx == 0:
			btn.modulate = Color(1.0, 0.94, 0.55)
		elif idx > 0:
			btn.modulate = Color(0.68, 0.96, 1.0)
		else:
			btn.modulate = Color(0.72, 0.74, 0.80)

	var names: Array[String] = []
	for i in range(selected_ids.size()):
		var h: Dictionary = HeroDBScript.get_hero(selected_ids[i])
		var role := "주인공" if i == 0 else ("동료%d" % i)
		names.append("[%s] %s" % [role, h["name"]])
	status_lbl.text = "현재 편성 (%d/3): " % selected_ids.size() + ("  |  ".join(names) if not names.is_empty() else "캐릭터 3명을 클릭하세요")
	btn_start.disabled = selected_ids.size() != 3
