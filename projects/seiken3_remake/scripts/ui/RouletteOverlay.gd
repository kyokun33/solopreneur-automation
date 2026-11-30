extends PanelContainer
class_name RouletteOverlay

## Iconic Seiken Densetsu 3 Treasure Chest Trap Roulette!

signal finished(success: bool, reward_text: String)

var spinning: bool = false
var slot_idx: int = 0
var spin_timer: float = 0.0
var slots: Array[String] = ["OK", "OK", "TRAP", "OK", "OK", "TRAP"]
var wheel_label: Label
var btn_stop: Button

func _ready() -> void:
	visible = false
	offset_left = 360.0
	offset_top = 200.0
	offset_right = 920.0
	offset_bottom = 470.0
	var style := StyleBoxFlat.new()
	style.bg_color = Color(0.09, 0.07, 0.14, 0.95)
	style.border_color = Color(1.0, 0.86, 0.32)
	style.set_border_width_all(3)
	style.set_corner_radius_all(12)
	style.set_content_margin_all(22)
	add_theme_stylebox_override("panel", style)

	var vbox := VBoxContainer.new()
	vbox.add_theme_constant_override("separation", 14)
	add_child(vbox)

	var title := Label.new()
	title.text = "🎁 성검전설 3 보물상자 룰렛! (OK에서 멈추세요!)"
	title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	title.add_theme_font_size_override("font_size", 19)
	title.add_theme_color_override("font_color", Color(1.0, 0.92, 0.45))
	vbox.add_child(title)

	wheel_label = Label.new()
	wheel_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	wheel_label.add_theme_font_size_override("font_size", 24)
	vbox.add_child(wheel_label)

	btn_stop = Button.new()
	btn_stop.text = "🛑 룰렛 멈추기! (클릭 또는 Space)"
	btn_stop.custom_minimum_size = Vector2(280, 44)
	btn_stop.pressed.connect(_stop_roulette)
	vbox.add_child(btn_stop)

func open_roulette() -> void:
	var has_hawkeye := false
	for h in SD3State.party:
		if str(h["id"]) == "hawkeye":
			has_hawkeye = true
	slots = ["OK", "OK", "OK", "OK", "OK", "TRAP"] if has_hawkeye else ["OK", "OK", "TRAP", "OK", "OK", "TRAP"]
	spinning = true
	slot_idx = 0
	visible = true
	_refresh_wheel()

func _process(delta: float) -> void:
	if not spinning:
		return
	spin_timer += delta
	if spin_timer >= 0.095:
		spin_timer = 0.0
		slot_idx = (slot_idx + 1) % slots.size()
		SfxManager.play_ring_tick()
		_refresh_wheel()
	if Input.is_action_just_pressed("attack"):
		_stop_roulette()

func _refresh_wheel() -> void:
	var parts: Array[String] = []
	for i in range(slots.size()):
		var tok := "✅OK" if slots[i] == "OK" else "💥함정"
		parts.append(("【%s】" % tok) if i == slot_idx else tok)
	wheel_label.text = "  ".join(parts)

func _stop_roulette() -> void:
	if not spinning:
		return
	spinning = false
	visible = false
	var is_ok := slots[slot_idx] == "OK"
	var msg := ""
	if is_ok:
		var roll := randf()
		if roll < 0.35:
			SD3State.inventory["mystery_seed"] = int(SD3State.inventory.get("mystery_seed", 0)) + 1
			msg = "🌟 대박!! [???의 씨앗] 획득! (2차 전직 재료!)"
		elif roll < 0.72:
			SD3State.inventory["item_seed"] = int(SD3State.inventory.get("item_seed", 0)) + 1
			SD3State.luc += 90
			msg = "🌱 [신비한 씨앗] + 90 루크 획득!"
		else:
			SD3State.inventory["chocolate"] = int(SD3State.inventory.get("chocolate", 0)) + 2
			SD3State.luc += 120
			msg = "🍫 [초콜릿 ×2] + 120 루크 획득!"
		SfxManager.play_jackpot()
	else:
		SD3State.luc += 25
		msg = "💥 함정 발동! (-18 HP) 그래도 25 루크 획득!"
		SfxManager.play_hit()
	SD3State.state_changed.emit()
	finished.emit(is_ok, msg)
