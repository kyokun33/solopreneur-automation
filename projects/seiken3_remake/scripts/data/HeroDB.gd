extends RefCounted
class_name HeroDB

## Focused 3-Hero Roster (Pick 1 of 3!): Swordsman / Brawler / Mage
## Each hero has 5 distinct skills: Basic (Space) + Ranged (Q) + Dash (Shift) + AoE (E) + Ultimate (R)!

const HEROES := [
	{
		"id": "duran", "name": "검사 듀란", "title": "왕국 성검 기사",
		"weapon": "장검", "sheet": "res://assets/sprites/hero_swordsman.png", "tint": Color.WHITE,
		"desc": "균형 잡힌 최강 근접 검사!\n[Space] 대검 베기 | [Q] 황금 검기파 | [Shift] 질풍 일섬\n[E] 360° 회전 검무 | [R] 성검 십자 대폭발",
		"base": {"hp": 160, "mp": 40, "str": 11, "agi": 8, "vit": 10, "int": 6, "spi": 7, "luk": 7},
		"skills": {
			"ranged": "황금 검기파",
			"dash": "질풍 일섬",
			"aoe": "회전 검무",
			"ult": "성검 십자 대폭발"
		},
		"specials": ["십자 베기 (Lv.1)", "선풍검 (Lv.2)", "성검 십자 대폭발 (Lv.3)"],
		"classes": {
			"0": "파이터",
			"L": "나이트 (빛)", "D": "글래디에이터 (어둠)",
			"LL": "팔라딘 (빛·빛)", "LD": "로드 (빛·어둠)",
			"DL": "소드마스터 (어둠·빛)", "DD": "듀얼리스트 (어둠·어둠)"
		}
	},
	{
		"id": "kevin", "name": "투사 케빈", "title": "수인 왕국 무도가",
		"weapon": "화염 건틀릿", "sheet": "res://assets/sprites/hero_brawler.png", "tint": Color.WHITE,
		"desc": "초고속 연타와 폭발 넉백! (🌙 밤 야수화 ATK ×1.5)\n[Space] 고속 연타권 | [Q] 기공파 | [Shift] 호랑이 돌진권\n[E] 대지 분쇄 강타 | [R] 청룡 백열 난무",
		"base": {"hp": 175, "mp": 35, "str": 12, "agi": 10, "vit": 9, "int": 5, "spi": 6, "luk": 7},
		"skills": {
			"ranged": "기공파",
			"dash": "호랑이 돌진권",
			"aoe": "대지 분쇄 강타",
			"ult": "청룡 백열 난무"
		},
		"specials": ["몽환투무 (Lv.1)", "백열권 (Lv.2)", "청룡 백열 난무 (Lv.3)"],
		"classes": {
			"0": "그래플러",
			"L": "몽크 (빛)", "D": "배셔 (어둠)",
			"LL": "갓 핸드 (빛·빛)", "LD": "워리어 몽크 (빛·어둠)",
			"DL": "데스 핸드 (어둠·빛)", "DD": "더비쉬 (어둠·어둠)"
		}
	},
	{
		"id": "angela", "name": "마법사 안젤라", "title": "마법 왕국 대마도사",
		"weapon": "수정 지팡이", "sheet": "res://assets/sprites/hero_mage.png", "tint": Color.WHITE,
		"desc": "화려한 원거리 폭격과 빙결 광역 제어!\n[Space] 마력탄 | [Q] 3연발 파이어볼 | [Shift] 블링크 텔레포트\n[E] 블리자드 노바 | [R] 에인션트 메테오",
		"base": {"hp": 125, "mp": 85, "str": 6, "agi": 8, "vit": 7, "int": 13, "spi": 10, "luk": 8},
		"skills": {
			"ranged": "3연발 파이어볼",
			"dash": "블링크 텔레포트",
			"aoe": "블리자드 노바",
			"ult": "에인션트 메테오"
		},
		"specials": ["더블 스펠 (Lv.1)", "핑크 타이푼 (Lv.2)", "에인션트 메테오 (Lv.3)"],
		"classes": {
			"0": "매지션",
			"L": "소서리스 (빛)", "D": "델바 (어둠)",
			"LL": "그랜드 디비나 (빛·빛)", "LD": "아크메이지 (빛·어둠)",
			"DL": "룬 마스터 (어둠·빛)", "DD": "마구스 (어둠·어둠)"
		}
	},
]

const DAYS := [
	{"name": "루나 데이 (달)", "spirit": "어둠 정령 셰이드", "col": Color(0.75, 0.55, 1.0)},
	{"name": "살라만다 데이 (불)", "spirit": "불 정령 살라만더", "col": Color(1.0, 0.45, 0.25)},
	{"name": "운디네 데이 (물)", "spirit": "물 정령 운디네", "col": Color(0.35, 0.78, 1.0)},
	{"name": "드라이어드 데이 (나무)", "spirit": "나무 정령 드라이어드", "col": Color(0.45, 0.95, 0.52)},
	{"name": "진 데이 (바람)", "spirit": "바람 정령 진", "col": Color(0.72, 1.0, 0.85)},
	{"name": "놈 데이 (땅)", "spirit": "땅 정령 놈", "col": Color(0.92, 0.76, 0.42)},
	{"name": "마나 홀리데이 (빛)", "spirit": "빛 정령 위스프", "col": Color(1.0, 0.95, 0.45)},
]

const ITEMS := {
	"candy": {"name": "사탕", "price": 20, "desc": "HP +60 회복"},
	"chocolate": {"name": "초콜릿", "price": 65, "desc": "HP +160 회복"},
	"walnut": {"name": "마법의 호두", "price": 100, "desc": "MP +40 회복"},
	"cup_of_wishes": {"name": "천사의 성배", "price": 150, "desc": "HP/MP 100% 완전 회복"},
	"item_seed": {"name": "신비한 씨앗", "price": 180, "desc": "여관 화분에 심어 레어 아이템 획득!"},
	"mystery_seed": {"name": "???의 씨앗", "price": 450, "desc": "2차 전직(클래스3) 필수 전직 아이템!"},
}

static func get_hero(hero_id: String) -> Dictionary:
	for h in HEROES:
		if h["id"] == hero_id:
			return h
	return HEROES[0]
