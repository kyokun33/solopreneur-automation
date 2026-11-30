extends RefCounted
class_name ItemDB

const MATERIALS := {
	"slime_gel": {"name": "슬라임 점액", "color": Color(0.35, 0.9, 0.45)},
	"bat_wing": {"name": "박쥐 날개막", "color": Color(0.65, 0.45, 0.85)},
	"bone_shard": {"name": "마력 뼈조각", "color": Color(0.92, 0.90, 0.82)},
	"iron_ore": {"name": "던전 철광석", "color": Color(0.65, 0.72, 0.80)},
	"boss_core": {"name": "보스 마력핵", "color": Color(1.0, 0.45, 0.25)},
}

const GOODS := {
	"hp_potion": {"name": "하급 체력 물약", "price": 80, "type": "물약", "min_lv": 1, "desc": "던전에서 HP +45 회복 / 상점 판매"},
	"iron_dagger": {"name": "수습생 단검", "price": 120, "type": "무기", "min_lv": 1, "desc": "가벼운 입문 단검"},
	"wood_shield": {"name": "참나무 방패", "price": 110, "type": "방패", "min_lv": 1, "desc": "기본 방어구"},
	"escape_scroll": {"name": "귀환 두루마리", "price": 150, "type": "주문서", "min_lv": 1, "desc": "던전에서 전리품 100% 보존 귀환"},
	"rage_potion": {"name": "광폭 영약", "price": 240, "type": "물약", "min_lv": 2, "desc": "던전에서 12초간 공격력 1.6배"},
	"crimson_blade": {"name": "흑적 장검", "price": 420, "type": "무기", "min_lv": 2, "desc": "은퇴 용사의 비기"},
	"elixir": {"name": "성수의 엘릭서", "price": 380, "type": "합성", "min_lv": 1, "desc": "합성의 솥 제작! HP 100% 완전 회복"},
	"mana_blade": {"name": "성검 마나블레이드", "price": 850, "type": "합성", "min_lv": 1, "desc": "합성의 솥 전설 무기! 판매 시 초고가"},
	"dragon_aegis": {"name": "마력 방패", "price": 680, "type": "방패", "min_lv": 3, "desc": "보스전용 고급 방패"},
}

const SYNTHESIS_RECIPES := [
	{
		"id": "elixir",
		"name": "성수의 엘릭서",
		"desc": "체력 물약 ×2 -> 완전 회복 영약 (380G)",
		"req_goods": {"hp_potion": 2},
		"req_mats": {},
		"result_good": "elixir",
		"xp": 35,
	},
	{
		"id": "mana_blade",
		"name": "성검 마나블레이드",
		"desc": "수습생 단검 ×1 + 철광석 ×3 -> 전설 무기 (850G)",
		"req_goods": {"iron_dagger": 1},
		"req_mats": {"iron_ore": 3},
		"result_good": "mana_blade",
		"xp": 65,
	},
	{
		"id": "escape_scroll",
		"name": "시렌의 귀환 두루마리",
		"desc": "박쥐 날개 ×1 + 뼈조각 ×1 -> 안전 귀환서 (150G)",
		"req_goods": {},
		"req_mats": {"bat_wing": 1, "bone_shard": 1},
		"result_good": "escape_scroll",
		"xp": 30,
	},
]
