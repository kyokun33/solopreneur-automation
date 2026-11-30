extends Node

const HeroDBScript := preload("res://scripts/data/HeroDB.gd")

signal state_changed
signal zone_requested(zone_id: String)
signal log_message(msg: String)

var party: Array[Dictionary] = []
var active_idx: int = 0
var luc: int = 450 # Seiken Densetsu 3 currency (Luc)
var time_of_day: float = 0.25 # 0.0..1.0 (day: 0.15..0.60, night: 0.60..1.0 & 0.0..0.15)
var day_of_week: int = 6 # Starts on Mana Holiday!
var current_zone: String = "town"
var boss_defeated: bool = false

var inventory: Dictionary = {
	"candy": 5,
	"chocolate": 2,
	"walnut": 2,
	"cup_of_wishes": 2,
	"item_seed": 1,
	"mystery_seed": 0,
}

func _ready() -> void:
	# Default 3-hero party so individual scene tests work immediately
	if party.is_empty():
		init_party(["duran", "angela", "charlotte"])

func init_party(hero_ids: Array[String]) -> void:
	party.clear()
	for hid in hero_ids:
		var tpl: Dictionary = HeroDBScript.get_hero(hid)
		var b: Dictionary = tpl["base"]
		party.append({
			"id": hid,
			"name": str(tpl["name"]),
			"title": str(tpl["title"]),
			"tint": tpl["tint"],
			"level": 1,
			"xp": 0,
			"hp": int(b["hp"]),
			"max_hp": int(b["hp"]),
			"mp": int(b["mp"]),
			"max_mp": int(b["mp"]),
			"str": int(b["str"]),
			"agi": int(b["agi"]),
			"vit": int(b["vit"]),
			"int": int(b["int"]),
			"spi": int(b["spi"]),
			"luk": int(b["luk"]),
			"stat_points": 0,
			"class_tier": 0,
			"class_path": "0",
			"class_name": str(tpl["classes"]["0"]),
			"special_gauge": 0.0, # 0..300 (Lv.1=100, Lv.2=200, Lv.3=300)
			"atk_buff": 0.0,
		})
	active_idx = 0
	luc = 450
	time_of_day = 0.25
	day_of_week = 6
	boss_defeated = false
	inventory = {"candy": 5, "chocolate": 2, "walnut": 2, "cup_of_wishes": 2, "item_seed": 1, "mystery_seed": 0}
	state_changed.emit()

func is_night() -> bool:
	return time_of_day >= 0.60 or time_of_day < 0.15

func advance_time(delta_hours: float) -> void:
	time_of_day += delta_hours
	if time_of_day >= 1.0:
		time_of_day -= 1.0
		day_of_week = (day_of_week + 1) % 7
		state_changed.emit()

func toggle_day_night() -> void:
	if is_night():
		time_of_day = 0.25
		day_of_week = (day_of_week + 1) % 7
	else:
		time_of_day = 0.72
	state_changed.emit()

func get_active_hero() -> Dictionary:
	if party.is_empty():
		return {}
	return party[clampi(active_idx, 0, party.size() - 1)]

func switch_active_hero(idx: int) -> void:
	if idx >= 0 and idx < party.size() and int(party[idx]["hp"]) > 0:
		active_idx = idx
		SfxManager.play_ring_tick()
		state_changed.emit()

func cycle_active_hero() -> void:
	for step in range(1, party.size() + 1):
		var cand := (active_idx + step) % party.size()
		if int(party[cand]["hp"]) > 0:
			switch_active_hero(cand)
			return

func get_hero_atk(h: Dictionary) -> int:
	var base_atk := int(h["str"]) * 2 + int(h["level"]) * 3 + int(h["class_tier"]) * 12
	# Kevin's iconic Seiken 3 Night Beast Transformation!
	if str(h["id"]) == "kevin" and is_night():
		base_atk = int(base_atk * 1.5)
	if float(h.get("atk_buff", 0.0)) > 0.0:
		base_atk = int(base_atk * 1.35)
	return base_atk

func get_hero_mag(h: Dictionary) -> int:
	var base_mag := int(h["int"]) * 3 + int(h["spi"]) * 2 + int(h["class_tier"]) * 16
	# Mana Holiday / Spirit Day bonus!
	if day_of_week == 6:
		base_mag = int(base_mag * 1.2)
	return base_mag

func get_max_gauge(h: Dictionary) -> float:
	# Class 1 = Lv.1 (100), Class 2 = Lv.2 (200), Class 3 = Lv.3 (300)
	return float((int(h["class_tier"]) + 1) * 100)

func add_party_xp(xp_gain: int) -> Array[String]:
	var level_ups: Array[String] = []
	for h in party:
		if int(h["hp"]) <= 0:
			continue
		h["xp"] = int(h["xp"]) + xp_gain
		var req := int(h["level"]) * 45
		while int(h["xp"]) >= req:
			h["xp"] = int(h["xp"]) - req
			h["level"] = int(h["level"]) + 1
			h["stat_points"] = int(h["stat_points"]) + 1
			h["max_hp"] = int(h["max_hp"]) + 16 + int(h["vit"])
			h["max_mp"] = int(h["max_mp"]) + 5 + int(int(h["int"]) / 2)
			h["hp"] = int(h["max_hp"])
			h["mp"] = int(h["max_mp"])
			req = int(h["level"]) * 45
			level_ups.append("⭐ %s Lv.%d 달성! (스탯 포인트 +1)" % [h["name"], int(h["level"])])
			SfxManager.play_levelup()
	state_changed.emit()
	return level_ups

func spend_stat_point(hero_idx: int, stat_key: String) -> bool:
	if hero_idx < 0 or hero_idx >= party.size():
		return false
	var h: Dictionary = party[hero_idx]
	if int(h["stat_points"]) <= 0:
		return false
	h["stat_points"] = int(h["stat_points"]) - 1
	h[stat_key] = int(h[stat_key]) + 1
	if stat_key == "vit":
		h["max_hp"] = int(h["max_hp"]) + 12
		h["hp"] = min(int(h["max_hp"]), int(h["hp"]) + 12)
	elif stat_key == "int" or stat_key == "spi":
		h["max_mp"] = int(h["max_mp"]) + 6
		h["mp"] = min(int(h["max_mp"]), int(h["mp"]) + 6)
	SfxManager.play_coin()
	state_changed.emit()
	return true

func can_class_change(hero_idx: int) -> bool:
	if hero_idx < 0 or hero_idx >= party.size():
		return false
	var h: Dictionary = party[hero_idx]
	var tier := int(h["class_tier"])
	if tier == 0:
		return int(h["level"]) >= 3 # Streamlined from Lv.18 -> Lv.3 for snappy play!
	elif tier == 1:
		return int(h["level"]) >= 6 and int(inventory.get("mystery_seed", 0)) >= 1
	return false

func do_class_change(hero_idx: int, branch: String) -> String:
	# branch: "L" (Light) or "D" (Dark)
	if not can_class_change(hero_idx):
		return ""
	var h: Dictionary = party[hero_idx]
	var tpl: Dictionary = HeroDBScript.get_hero(str(h["id"]))
	var tier := int(h["class_tier"])
	var new_path := branch if tier == 0 else (str(h["class_path"]) + branch)
	if tier == 1:
		inventory["mystery_seed"] = int(inventory.get("mystery_seed", 0)) - 1
	h["class_tier"] = tier + 1
	h["class_path"] = new_path
	h["class_name"] = str(tpl["classes"].get(new_path, "전설 클래스"))
	h["max_hp"] = int(h["max_hp"]) + 45
	h["hp"] = int(h["max_hp"])
	h["max_mp"] = int(h["max_mp"]) + 15
	h["mp"] = int(h["max_mp"])
	if branch == "L":
		h["vit"] = int(h["vit"]) + 3
		h["spi"] = int(h["spi"]) + 3
	else:
		h["str"] = int(h["str"]) + 4
		h["int"] = int(h["int"]) + 3
	SfxManager.play_jackpot()
	state_changed.emit()
	return "🌟 %s → [%s] 전직 완료! (필살기 Lv.%d 해금!)" % [h["name"], h["class_name"], int(h["class_tier"]) + 1]

func full_party_heal() -> void:
	for h in party:
		h["hp"] = int(h["max_hp"])
		h["mp"] = int(h["max_mp"])
	SfxManager.play_levelup()
	state_changed.emit()

func plant_seed(seed_key: String) -> String:
	if int(inventory.get(seed_key, 0)) <= 0:
		return "씨앗이 부족합니다!"
	inventory[seed_key] = int(inventory[seed_key]) - 1
	if seed_key == "item_seed":
		var roll := randf()
		if roll < 0.35:
			inventory["mystery_seed"] = int(inventory.get("mystery_seed", 0)) + 1
			SfxManager.play_jackpot()
			state_changed.emit()
			return "🌱 대박!! [???의 씨앗]이 피어났습니다! (2차 전직 재료!)"
		elif roll < 0.70:
			inventory["chocolate"] = int(inventory.get("chocolate", 0)) + 2
			SfxManager.play_coin()
			state_changed.emit()
			return "🌱 화분에서 [초콜릿 ×2] 수확!"
		else:
			inventory["cup_of_wishes"] = int(inventory.get("cup_of_wishes", 0)) + 1
			SfxManager.play_coin()
			state_changed.emit()
			return "🌱 화분에서 [천사의 성배 ×1] 수확!"
	state_changed.emit()
	return "씨앗을 심었습니다."
