extends Node

var gold: int = 350
var day: int = 1
var craft_level: int = 1
var craft_xp: int = 0
var shop_reputation: int = 10
var dungeon_clears: int = 0

# Hero combat stats (upgradable with gold & class change!)
var hero_max_hp: int = 110
var hero_atk: int = 24
var hero_dash_cd: float = 0.65
# Seiken Densetsu 3 class branch: "none" | "light" (성기사) | "dark" (마왕사냥꾼)
var hero_class: String = "none"

# Materials farmed in dungeon
var materials: Dictionary = {
	"slime_gel": 3,
	"bat_wing": 1,
	"bone_shard": 1,
	"iron_ore": 3,
	"boss_core": 0,
}

# Crafted goods & dungeon consumables (used in Shop & Seiken 2 Ring Command!)
var inventory_goods: Dictionary = {
	"hp_potion": 3,
	"iron_dagger": 1,
	"escape_scroll": 1,
}

# Shop display slots (max 4 slots)
var shop_shelf: Array[Dictionary] = [
	{"kind": "good", "id": "hp_potion", "name": "하급 체력 물약", "price": 80, "mutant": false},
	{"kind": "good", "id": "iron_dagger", "name": "수습생 단검", "price": 120, "mutant": false},
]

# Captured monsters waiting to be trained into companions
var captured_monsters: Array[Dictionary] = [
	{"id": "slime", "name": "던전 슬라임", "base_price": 160}
]

# Trained companion monsters ready to sell OR deploy to dungeon party
var companion_stock: Array[Dictionary] = []

# Seiken Densetsu 3 Party Companions deployed into the dungeon (max 2)
var party_companions: Array[Dictionary] = []

# Shiren the Wanderer Unidentified Pots/Chests waiting for appraisal!
var unidentified_pots: Array[Dictionary] = [
	{"tier": 1, "label": "🏺 수상한 고대 항아리"}
]

func reset_new_game() -> void:
	gold = 350
	day = 1
	craft_level = 1
	craft_xp = 0
	shop_reputation = 10
	dungeon_clears = 0
	hero_max_hp = 110
	hero_atk = 24
	hero_dash_cd = 0.65
	hero_class = "none"
	materials = {"slime_gel": 3, "bat_wing": 1, "bone_shard": 1, "iron_ore": 3, "boss_core": 0}
	inventory_goods = {"hp_potion": 3, "iron_dagger": 1, "escape_scroll": 1}
	shop_shelf = [
		{"kind": "good", "id": "hp_potion", "name": "하급 체력 물약", "price": 80, "mutant": false},
		{"kind": "good", "id": "iron_dagger", "name": "수습생 단검", "price": 120, "mutant": false},
	]
	captured_monsters = [{"id": "slime", "name": "던전 슬라임", "base_price": 160}]
	companion_stock = []
	party_companions = []
	unidentified_pots = [{"tier": 1, "label": "🏺 수상한 고대 항아리"}]
	EventBus.gold_changed.emit(gold)
	EventBus.day_changed.emit(day)
	EventBus.inventory_changed.emit()

func add_gold(amount: int) -> void:
	gold = max(0, gold + amount)
	EventBus.gold_changed.emit(gold)

func add_material(mat_id: String, count: int = 1) -> void:
	materials[mat_id] = int(materials.get(mat_id, 0)) + count
	EventBus.inventory_changed.emit()

func add_good(good_id: String, count: int = 1) -> void:
	inventory_goods[good_id] = max(0, int(inventory_goods.get(good_id, 0)) + count)
	EventBus.inventory_changed.emit()

func consume_good(good_id: String) -> bool:
	if int(inventory_goods.get(good_id, 0)) <= 0:
		return false
	inventory_goods[good_id] = int(inventory_goods[good_id]) - 1
	EventBus.inventory_changed.emit()
	return true

func add_unidentified_pot(tier: int = 1) -> void:
	var lbl := "🏺 빛나는 유물 항아리" if tier >= 2 else "🏺 수상한 고대 항아리"
	unidentified_pots.append({"tier": tier, "label": lbl})
	EventBus.inventory_changed.emit()

func appraise_pot(index: int) -> String:
	if index < 0 or index >= unidentified_pots.size():
		return ""
	var pot: Dictionary = unidentified_pots[index]
	unidentified_pots.remove_at(index)
	var tier := int(pot.get("tier", 1))
	var roll := randf()
	var msg := ""
	if roll < 0.22 + (0.12 if tier >= 2 else 0.0):
		add_good("mana_blade", 1)
		SfxManager.play_jackpot()
		msg = "🌟 초대박 감정!! [성검 마나블레이드 (850G)] 발견!"
	elif roll < 0.48:
		var bonus_g := 180 * tier
		add_gold(bonus_g)
		SfxManager.play_coin()
		msg = "💰 황금 항아리였다! +%dG 획득!" % bonus_g
	elif roll < 0.75:
		add_good("elixir", 1)
		SfxManager.play_levelup()
		msg = "🧪 고대 비약 발견! [성수의 엘릭서] 획득!"
	else:
		add_material("iron_ore", 2)
		add_material("bone_shard", 2)
		SfxManager.play_capture()
		msg = "⚒️ 희귀 광석 항아리! 철광석×2 + 마력 뼈×2 획득!"
	EventBus.inventory_changed.emit()
	SaveSystem.save_game()
	return msg

func can_synthesize(recipe: Dictionary) -> bool:
	var req_g: Dictionary = recipe.get("req_goods", {})
	for k in req_g.keys():
		if int(inventory_goods.get(k, 0)) < int(req_g[k]):
			return false
	var req_m: Dictionary = recipe.get("req_mats", {})
	for k in req_m.keys():
		if int(materials.get(k, 0)) < int(req_m[k]):
			return false
	return true

func synthesize_item(recipe: Dictionary) -> bool:
	if not can_synthesize(recipe):
		return false
	var req_g: Dictionary = recipe.get("req_goods", {})
	for k in req_g.keys():
		inventory_goods[k] = int(inventory_goods.get(k, 0)) - int(req_g[k])
	var req_m: Dictionary = recipe.get("req_mats", {})
	for k in req_m.keys():
		materials[k] = int(materials.get(k, 0)) - int(req_m[k])
	var res_id: String = str(recipe.get("result_good", "elixir"))
	inventory_goods[res_id] = int(inventory_goods.get(res_id, 0)) + 1
	add_craft_xp(int(recipe.get("xp", 35)))
	EventBus.inventory_changed.emit()
	SaveSystem.save_game()
	return true

func add_craft_xp(xp: int) -> void:
	craft_xp += xp
	var next_req := craft_level * 80
	while craft_xp >= next_req:
		craft_xp -= next_req
		craft_level += 1
		next_req = craft_level * 80
		SfxManager.play_levelup()
		EventBus.log_message.emit("🎉 제작 숙련도 Lv.%d 달성! 신규 레시피 해금!" % craft_level)
	EventBus.craft_skill_changed.emit(craft_level, craft_xp)

func can_craft(recipe: Dictionary) -> bool:
	if craft_level < int(recipe.get("req_lv", 1)):
		return false
	var cost: Dictionary = recipe.get("cost", {})
	for k in cost.keys():
		if int(materials.get(k, 0)) < int(cost[k]):
			return false
	return true

func craft_item(recipe: Dictionary) -> bool:
	if not can_craft(recipe):
		return false
	var cost: Dictionary = recipe.get("cost", {})
	for k in cost.keys():
		materials[k] = int(materials.get(k, 0)) - int(cost[k])
	var gid: String = recipe["id"]
	inventory_goods[gid] = int(inventory_goods.get(gid, 0)) + 1
	add_craft_xp(int(recipe.get("xp", 25)))
	EventBus.inventory_changed.emit()
	SaveSystem.save_game()
	return true

# Seiken Densetsu 3 Light/Dark Companion Training!
func train_captured_monster(index: int, alignment: String = "light") -> Dictionary:
	if index < 0 or index >= captured_monsters.size():
		return {}
	var mon: Dictionary = captured_monsters[index]
	captured_monsters.remove_at(index)
	var is_mutant: bool = randf() < 0.28
	var base_price: int = int(mon.get("base_price", 160))
	var final_price: int = base_price * (3 if is_mutant else 1)
	var mon_name: String = str(mon.get("name", "몬스터"))
	var prefix := "☀️성광 " if alignment == "light" else "🌙암흑 "
	var title: String = ("★변이 " + prefix + mon_name) if is_mutant else (prefix + "동료 " + mon_name)
	var atk_val := (18 if alignment == "dark" else 13) + (8 if is_mutant else 0)
	var comp: Dictionary = {
		"kind": "companion",
		"id": str(mon.get("id", "slime")),
		"name": title,
		"price": final_price,
		"mutant": is_mutant,
		"alignment": alignment,
		"atk": atk_val,
	}
	companion_stock.append(comp)
	EventBus.inventory_changed.emit()
	SaveSystem.save_game()
	return comp

func deploy_companion_to_party(stock_idx: int) -> bool:
	if party_companions.size() >= 2 or stock_idx < 0 or stock_idx >= companion_stock.size():
		return false
	var comp: Dictionary = companion_stock[stock_idx]
	companion_stock.remove_at(stock_idx)
	party_companions.append(comp)
	EventBus.inventory_changed.emit()
	SaveSystem.save_game()
	return true

func recall_companion_from_party(party_idx: int) -> bool:
	if party_idx < 0 or party_idx >= party_companions.size():
		return false
	var comp: Dictionary = party_companions[party_idx]
	party_companions.remove_at(party_idx)
	companion_stock.append(comp)
	EventBus.inventory_changed.emit()
	SaveSystem.save_game()
	return true

func set_hero_class(new_class: String) -> bool:
	if gold < 250:
		return false
	add_gold(-250)
	hero_class = new_class
	if new_class == "light":
		hero_max_hp += 40
	elif new_class == "dark":
		hero_atk += 10
	SfxManager.play_jackpot()
	EventBus.inventory_changed.emit()
	SaveSystem.save_game()
	return true

func get_hero_class_label() -> String:
	match hero_class:
		"light": return "☀️ 빛의 성기사"
		"dark": return "🌙 암흑 마왕사냥꾼"
		_: return "⚔️ 은퇴 용사"

func advance_day() -> void:
	day += 1
	EventBus.day_changed.emit(day)
	SaveSystem.save_game()
