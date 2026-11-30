extends PanelContainer
class_name TownServicesOverlay

## Seiken Densetsu 3 Town & Golden Mana Statue Menu:
## - Level-Up Stat Allocation (STR/AGI/VIT/INT/SPI/LUK)
## - 1st & 2nd Light/Dark Class Change (4-way tree!)
## - Inn (Full Heal + Day/Night switch + Magic Pot Seed Planting)
## - Item Shop (Buy Candy, Chocolate, Walnut, Cup of Wishes, Seeds)

const HeroDBScript := preload("res://scripts/data/HeroDB.gd")

signal closed

var content_vbox: VBoxContainer
var status_lbl: Label
var current_mode: String = "statue"

func _ready() -> void:
	visible = false
	offset_left = 180.0
	offset_top = 80.0
	offset_right = 1100.0
	offset_bottom = 610.0
	var style := StyleBoxFlat.new()
	style.bg_color = Color(0.07, 0.07, 0.12, 0.96)
	style.border_color = Color(0.95, 0.82, 0.35)
	style.set_border_width_all(3)
	style.set_corner_radius_all(10)
	style.set_content_margin_all(18)
	add_theme_stylebox_override("panel", style)

	var root_v := VBoxContainer.new()
	root_v.add_theme_constant_override("separation", 10)
	add_child(root_v)

	var top_bar := HBoxContainer.new()
	top_bar.add_theme_constant_override("separation", 10)
	root_v.add_child(top_bar)

	var btn_statue := Button.new()
	btn_statue.text = "🗽 마나 여신상 (전직 & 스탯)"
	btn_statue.pressed.connect(func(): open_mode("statue"))
	top_bar.add_child(btn_statue)

	var btn_inn := Button.new()
	btn_inn.text = "🛏️ 여관 & 씨앗 화분 (낮/밤)"
	btn_inn.pressed.connect(func(): open_mode("inn"))
	top_bar.add_child(btn_inn)

	var btn_shop := Button.new()
	btn_shop.text = "🏪 도구 상점"
	btn_shop.pressed.connect(func(): open_mode("shop"))
	top_bar.add_child(btn_shop)

	var spacer := Control.new()
	spacer.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	top_bar.add_child(spacer)

	var btn_close := Button.new()
	btn_close.text = "✖ 닫기 (Esc)"
	btn_close.pressed.connect(func():
		visible = false
		closed.emit()
	)
	top_bar.add_child(btn_close)

	status_lbl = Label.new()
	status_lbl.add_theme_color_override("font_color", Color(1.0, 0.92, 0.45))
	root_v.add_child(status_lbl)

	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	root_v.add_child(scroll)

	content_vbox = VBoxContainer.new()
	content_vbox.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	content_vbox.add_theme_constant_override("separation", 8)
	scroll.add_child(content_vbox)

func open_mode(mode: String) -> void:
	current_mode = mode
	visible = true
	_rebuild()

func _rebuild() -> void:
	for c in content_vbox.get_children():
		c.queue_free()

	if current_mode == "statue":
		status_lbl.text = "🗽 황금 마나 여신상 — 1차 전직(Lv.3+) / 2차 전직(Lv.6+ & ???의 씨앗) | 보유 ???씨앗: %d" % int(SD3State.inventory.get("mystery_seed", 0))
		var heal_btn := Button.new()
		heal_btn.text = "✨ 마나 여신상의 축복 — 파티 전원 HP/MP 100% 완전 회복 (무료)"
		heal_btn.pressed.connect(func():
			SD3State.full_party_heal()
			status_lbl.text = "✨ 파티 전원 HP/MP가 완전히 회복되었습니다!"
		)
		content_vbox.add_child(heal_btn)

		for i in range(SD3State.party.size()):
			var h: Dictionary = SD3State.party[i]
			var tpl: Dictionary = HeroDBScript.get_hero(str(h["id"]))
			var cls_map: Dictionary = tpl["classes"]
			var hdr := Label.new()
			hdr.text = "【%s】 %s (Lv.%d | HP %d/%d | MP %d/%d | 남은 스탯Pt: %d)" % [
				h["name"], h["class_name"], int(h["level"]), int(h["hp"]), int(h["max_hp"]),
				int(h["mp"]), int(h["max_mp"]), int(h["stat_points"])
			]
			hdr.add_theme_color_override("font_color", Color(0.68, 0.95, 1.0))
			content_vbox.add_child(hdr)

			# Stat allocation row
			var srow := HBoxContainer.new()
			for sk in [["str", "힘"], ["agi", "민첩"], ["vit", "체력"], ["int", "지성"], ["spi", "정신"], ["luk", "운"]]:
				var sb := Button.new()
				sb.text = "%s:%d (+1)" % [sk[1], int(h[sk[0]])]
				sb.disabled = int(h["stat_points"]) <= 0
				sb.size_flags_horizontal = Control.SIZE_EXPAND_FILL
				var hidx := i
				var key: String = sk[0]
				sb.pressed.connect(func():
					if SD3State.spend_stat_point(hidx, key):
						_rebuild()
				)
				srow.add_child(sb)
			content_vbox.add_child(srow)

			# Class Change row
			var tier := int(h["class_tier"])
			if tier < 2:
				var crow := HBoxContainer.new()
				var path_l := "L" if tier == 0 else (str(h["class_path"]) + "L")
				var path_d := "D" if tier == 0 else (str(h["class_path"]) + "D")
				var bl := Button.new()
				bl.text = "☀️ 빛 전직 → %s" % str(cls_map.get(path_l, "빛 클래스"))
				bl.disabled = not SD3State.can_class_change(i)
				bl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
				var bd := Button.new()
				bd.text = "🌙 어둠 전직 → %s" % str(cls_map.get(path_d, "어둠 클래스"))
				bd.disabled = not SD3State.can_class_change(i)
				bd.size_flags_horizontal = Control.SIZE_EXPAND_FILL
				var hidx2 := i
				bl.pressed.connect(func():
					var m := SD3State.do_class_change(hidx2, "L")
					if m != "":
						status_lbl.text = m
						_rebuild()
				)
				bd.pressed.connect(func():
					var m := SD3State.do_class_change(hidx2, "D")
					if m != "":
						status_lbl.text = m
						_rebuild()
				)
				crow.add_child(bl)
				crow.add_child(bd)
				content_vbox.add_child(crow)
			else:
				var max_lbl := Label.new()
				max_lbl.text = "  👑 최종 클래스 [%s] 달성 완료! (필살기 Lv.3 사용 가능)" % h["class_name"]
				content_vbox.add_child(max_lbl)

	elif current_mode == "inn":
		var dinfo: Dictionary = HeroDBScript.DAYS[SD3State.day_of_week]
		status_lbl.text = "🛏️ 여관 — 현재: %s (%s) | 보유 루크: %d Luc" % [
			"🌙 밤" if SD3State.is_night() else "☀️ 낮", dinfo["name"], SD3State.luc
		]
		var rest_btn := Button.new()
		rest_btn.text = "🛏️ 여관에서 휴식하기 (20 Luc — 전원 완전 회복 + 낮/밤 전환!)"
		rest_btn.disabled = SD3State.luc < 20
		rest_btn.pressed.connect(func():
			SD3State.luc -= 20
			SD3State.full_party_heal()
			SD3State.toggle_day_night()
			_rebuild()
		)
		content_vbox.add_child(rest_btn)

		var pot_btn := Button.new()
		pot_btn.text = "🌱 마법 화분에 [신비한 씨앗] 심기 (보유: %d개 — ???씨앗 획득 찬스!)" % int(SD3State.inventory.get("item_seed", 0))
		pot_btn.disabled = int(SD3State.inventory.get("item_seed", 0)) <= 0
		pot_btn.pressed.connect(func():
			status_lbl.text = SD3State.plant_seed("item_seed")
			_rebuild()
		)
		content_vbox.add_child(pot_btn)

	elif current_mode == "shop":
		status_lbl.text = "🏪 도구 상점 — 보유 루크: %d Luc" % SD3State.luc
		for k in HeroDBScript.ITEMS.keys():
			var item: Dictionary = HeroDBScript.ITEMS[k]
			var price := int(item["price"])
			var btn := Button.new()
			btn.text = "🛒 %s (%d Luc) — %s [보유:%d]" % [item["name"], price, item["desc"], int(SD3State.inventory.get(k, 0))]
			btn.disabled = SD3State.luc < price
			var item_key: String = k
			btn.pressed.connect(func():
				if SD3State.luc >= price:
					SD3State.luc -= price
					SD3State.inventory[item_key] = int(SD3State.inventory.get(item_key, 0)) + 1
					SfxManager.play_coin()
					SD3State.state_changed.emit()
					_rebuild()
			)
			content_vbox.add_child(btn)
