extends PanelContainer
class_name PartySelectOverlay

## Pick 1 of 3 Iconic Heroes (Swordsman / Brawler / Mage) with 16-bit Pixel Art Previews!

const Loader := preload("res://scripts/core/AssetLoader.gd")
const HeroDBScript := preload("res://scripts/data/HeroDB.gd")

signal party_confirmed(hero_ids: Array[String])

var selected_id: String = "duran"
var hero_cards: Dictionary = {}
var btn_start: Button

func _ready() -> void:
	set_anchors_preset(Control.PRESET_FULL_RECT)
	var bg := StyleBoxFlat.new()
	bg.bg_color = Color(0.05, 0.06, 0.11, 0.94)
	add_theme_stylebox_override("panel", bg)

	var margin := MarginContainer.new()
	margin.set_anchors_preset(Control.PRESET_FULL_RECT)
	margin.add_theme_constant_override("margin_left", 48)
	margin.add_theme_constant_override("margin_right", 48)
	margin.add_theme_constant_override("margin_top", 32)
	margin.add_theme_constant_override("margin_bottom", 32)
	add_child(margin)

	var vbox := VBoxContainer.new()
	vbox.add_theme_constant_override("separation", 16)
	margin.add_child(vbox)

	var title := Label.new()
	title.text = "⚔️ 성검전설 3 오픈월드 — 3인의 영웅 중 1명을 선택하세요! ⚔️"
	title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	title.add_theme_font_size_override("font_size", 26)
	title.add_theme_color_override("font_color", Color(1.0, 0.92, 0.45))
	vbox.add_child(title)

	var sub := Label.new()
	sub.text = "5760×3840 초대형 16비트 오픈월드 | 캐릭터별 5종 기술 (평타·원거리·대쉬·광역·필살기) · 링커맨드(Tab) · 빛/어둠 전직 · 보물상자 룰렛"
	sub.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	sub.add_theme_color_override("font_color", Color(0.78, 0.88, 0.98))
	vbox.add_child(sub)

	var hbox := HBoxContainer.new()
	hbox.add_theme_constant_override("separation", 18)
	hbox.size_flags_vertical = Control.SIZE_EXPAND_FILL
	vbox.add_child(hbox)

	for h in HeroDBScript.HEROES:
		var hid: String = str(h["id"])
		var card := PanelContainer.new()
		card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		card.size_flags_vertical = Control.SIZE_EXPAND_FILL
		hbox.add_child(card)

		var cv := VBoxContainer.new()
		cv.add_theme_constant_override("separation", 10)
		card.add_child(cv)

		# 16-bit Pixel Art Portrait Preview (Frame 0 of hero sprite sheet)
		var tex: Texture2D = Loader.load_tex(str(h["sheet"]))
		if tex:
			var at := AtlasTexture.new()
			at.atlas = tex
			at.region = Rect2(0, 0, 96, 96)
			var tr := TextureRect.new()
			tr.texture = at
			tr.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
			tr.custom_minimum_size = Vector2(140, 140)
			tr.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
			cv.add_child(tr)

		var name_l := Label.new()
		name_l.text = "【%s】 (%s)" % [h["name"], h["title"]]
		name_l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		name_l.add_theme_font_size_override("font_size", 19)
		name_l.add_theme_color_override("font_color", Color(1.0, 0.94, 0.45))
		cv.add_child(name_l)

		var desc_l := Label.new()
		desc_l.text = str(h["desc"])
		desc_l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		desc_l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		desc_l.size_flags_vertical = Control.SIZE_EXPAND_FILL
		cv.add_child(desc_l)

		var sel_btn := Button.new()
		sel_btn.text = "✅ 이 영웅 선택하기"
		sel_btn.custom_minimum_size = Vector2(0, 42)
		sel_btn.pressed.connect(func():
			selected_id = hid
			SfxManager.play_ring_tick()
			_refresh()
		)
		cv.add_child(sel_btn)
		hero_cards[hid] = card

	btn_start = Button.new()
	btn_start.custom_minimum_size = Vector2(420, 52)
	btn_start.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	btn_start.pressed.connect(func():
		SfxManager.play_jackpot()
		party_confirmed.emit([selected_id])
		visible = false
	)
	vbox.add_child(btn_start)
	_refresh()

func _refresh() -> void:
	for hid in hero_cards.keys():
		var card: PanelContainer = hero_cards[hid]
		var st := StyleBoxFlat.new()
		var is_sel: bool = (hid == selected_id)
		st.bg_color = Color(0.14, 0.16, 0.26, 0.96) if is_sel else Color(0.08, 0.09, 0.14, 0.90)
		st.border_color = Color(1.0, 0.88, 0.30) if is_sel else Color(0.32, 0.36, 0.48)
		st.set_border_width_all(4 if is_sel else 2)
		st.set_corner_radius_all(10)
		st.set_content_margin_all(14)
		card.add_theme_stylebox_override("panel", st)
	var cur: Dictionary = HeroDBScript.get_hero(selected_id)
	btn_start.text = "⚔️ [%s]로 초대형 오픈월드 모험 시작!" % cur["name"]
