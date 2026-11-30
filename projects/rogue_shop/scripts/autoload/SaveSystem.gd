extends Node

const SAVE_PATH := "user://rogue_shop_save.json"

func has_save() -> bool:
	return FileAccess.file_exists(SAVE_PATH)

func save_game() -> void:
	var data := {
		"gold": GameState.gold,
		"day": GameState.day,
		"craft_level": GameState.craft_level,
		"craft_xp": GameState.craft_xp,
		"shop_reputation": GameState.shop_reputation,
		"dungeon_clears": GameState.dungeon_clears,
		"hero_max_hp": GameState.hero_max_hp,
		"hero_atk": GameState.hero_atk,
		"hero_class": GameState.hero_class,
		"materials": GameState.materials,
		"inventory_goods": GameState.inventory_goods,
		"shop_shelf": GameState.shop_shelf,
		"captured_monsters": GameState.captured_monsters,
		"companion_stock": GameState.companion_stock,
		"party_companions": GameState.party_companions,
		"unidentified_pots": GameState.unidentified_pots,
	}
	var file := FileAccess.open(SAVE_PATH, FileAccess.WRITE)
	if file:
		file.store_string(JSON.stringify(data, "\t"))
		file.close()

func load_game() -> bool:
	if not FileAccess.file_exists(SAVE_PATH):
		return false
	var file := FileAccess.open(SAVE_PATH, FileAccess.READ)
	if not file:
		return false
	var parsed = JSON.parse_string(file.get_as_text())
	file.close()
	if typeof(parsed) != TYPE_DICTIONARY:
		return false
	GameState.gold = int(parsed.get("gold", GameState.gold))
	GameState.day = int(parsed.get("day", GameState.day))
	GameState.craft_level = int(parsed.get("craft_level", GameState.craft_level))
	GameState.craft_xp = int(parsed.get("craft_xp", GameState.craft_xp))
	GameState.shop_reputation = int(parsed.get("shop_reputation", GameState.shop_reputation))
	GameState.dungeon_clears = int(parsed.get("dungeon_clears", GameState.dungeon_clears))
	GameState.hero_max_hp = int(parsed.get("hero_max_hp", GameState.hero_max_hp))
	GameState.hero_atk = int(parsed.get("hero_atk", GameState.hero_atk))
	GameState.hero_class = str(parsed.get("hero_class", "none"))
	if typeof(parsed.get("materials")) == TYPE_DICTIONARY:
		GameState.materials = parsed["materials"]
	if typeof(parsed.get("inventory_goods")) == TYPE_DICTIONARY:
		GameState.inventory_goods = parsed["inventory_goods"]
	if typeof(parsed.get("shop_shelf")) == TYPE_ARRAY:
		GameState.shop_shelf.clear()
		for item in parsed["shop_shelf"]:
			if typeof(item) == TYPE_DICTIONARY:
				GameState.shop_shelf.append(item)
	if typeof(parsed.get("captured_monsters")) == TYPE_ARRAY:
		GameState.captured_monsters.clear()
		for m in parsed["captured_monsters"]:
			if typeof(m) == TYPE_DICTIONARY:
				GameState.captured_monsters.append(m)
	if typeof(parsed.get("companion_stock")) == TYPE_ARRAY:
		GameState.companion_stock.clear()
		for c in parsed["companion_stock"]:
			if typeof(c) == TYPE_DICTIONARY:
				GameState.companion_stock.append(c)
	if typeof(parsed.get("party_companions")) == TYPE_ARRAY:
		GameState.party_companions.clear()
		for p in parsed["party_companions"]:
			if typeof(p) == TYPE_DICTIONARY:
				GameState.party_companions.append(p)
	if typeof(parsed.get("unidentified_pots")) == TYPE_ARRAY:
		GameState.unidentified_pots.clear()
		for pot in parsed["unidentified_pots"]:
			if typeof(pot) == TYPE_DICTIONARY:
				GameState.unidentified_pots.append(pot)
	EventBus.gold_changed.emit(GameState.gold)
	EventBus.day_changed.emit(GameState.day)
	EventBus.inventory_changed.emit()
	return true
