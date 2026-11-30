extends RefCounted
class_name HeroDB

## Authentic Seiken Densetsu 3 (Trials of Mana) 6-Hero Roster & Light/Dark Class Trees
## Redesigned with original medieval fantasy visual tinting & pixel sprites!

const HEROES := [
	{
		"id": "duran", "name": "듀란", "title": "왕국 기사단 검사",
		"weapon": "장검", "tint": Color(1.0, 0.85, 0.82),
		"desc": "높은 공격력과 방패 방어! 검기로 전선을 돌파하는 정통 검사.",
		"base": {"hp": 140, "mp": 25, "str": 10, "agi": 7, "vit": 9, "int": 5, "spi": 6, "luk": 6},
		"specials": ["십자 베기 (Lv.1)", "선풍검 (Lv.2)", "대지분쇄검 (Lv.3)"],
		"classes": {
			"0": "파이터",
			"L": "나이트 (빛)", "D": "글래디에이터 (어둠)",
			"LL": "팔라딘 (빛·빛)", "LD": "로드 (빛·어둠)",
			"DL": "소드마스터 (어둠·빛)", "DD": "듀얼리스트 (어둠·어둠)"
		}
	},
	{
		"id": "angela", "name": "안젤라", "title": "마법 왕국의 왕녀",
		"weapon": "마법봉", "tint": Color(0.88, 0.72, 1.0),
		"desc": "강력한 원소 마법과 광역 필살기로 적을 섬멸하는 마도사.",
		"base": {"hp": 105, "mp": 60, "str": 5, "agi": 7, "vit": 6, "int": 11, "spi": 9, "luk": 7},
		"specials": ["더블 어택 (Lv.1)", "핑크 타이푼 (Lv.2)", "에인션트 (Lv.3)"],
		"classes": {
			"0": "매지션",
			"L": "소서리스 (빛)", "D": "델바 (어둠)",
			"LL": "그랜드 디비나 (빛·빛)", "LD": "아크메이지 (빛·어둠)",
			"DL": "룬 마스터 (어둠·빛)", "DD": "마구스 (어둠·어둠)"
		}
	},
	{
		"id": "kevin", "name": "케빈", "title": "수인 왕국의 격투가",
		"weapon": "격투갑", "tint": Color(0.75, 1.0, 0.78),
		"desc": "🌙 밤이 되면 야수화하여 공격력 1.5배 폭증! 최강 근접 폭딜러.",
		"base": {"hp": 145, "mp": 20, "str": 11, "agi": 9, "vit": 8, "int": 4, "spi": 6, "luk": 6},
		"specials": ["몽환투무 (Lv.1)", "백열권 (Lv.2)", "청룡살진권 (Lv.3)"],
		"classes": {
			"0": "그래플러",
			"L": "몽크 (빛)", "D": "배셔 (어둠)",
			"LL": "갓 핸드 (빛·빛)", "LD": "워리어 몽크 (빛·어둠)",
			"DL": "데스 핸드 (어둠·빛)", "DD": "더비쉬 (어둠·어둠)"
		}
	},
	{
		"id": "charlotte", "name": "샤를로트", "title": "성도의 어린 성직자",
		"weapon": "프레일", "tint": Color(1.0, 0.96, 0.68),
		"desc": "파티 전체 치유 '힐 라이트' 보유! 빛/어둠에 따라 소환술까지 구사.",
		"base": {"hp": 115, "mp": 55, "str": 6, "agi": 6, "vit": 7, "int": 8, "spi": 11, "luk": 8},
		"specials": ["뿅망치 강타 (Lv.1)", "점핑 어택 (Lv.2)", "데드 크러시 (Lv.3)"],
		"classes": {
			"0": "클레릭",
			"L": "프리스트 (빛)", "D": "인챈트리스 (어둠)",
			"LL": "비숍 (빛·빛)", "LD": "세이지 (빛·어둠)",
			"DL": "네크로맨서 (어둠·빛)", "DD": "이블 샤먼 (어둠·어둠)"
		}
	},
	{
		"id": "hawkeye", "name": "호크아이", "title": "사막의 의적 단원",
		"weapon": "쌍단검", "tint": Color(0.68, 0.88, 1.0),
		"desc": "빠른 2연타와 높은 운(LUK)! 보물상자 룰렛과 치명타에 특화.",
		"base": {"hp": 120, "mp": 35, "str": 8, "agi": 11, "vit": 6, "int": 7, "spi": 6, "luk": 11},
		"specials": ["분신 단검 (Lv.1)", "댄싱 대거 (Lv.2)", "화둔의 술 (Lv.3)"],
		"classes": {
			"0": "시프",
			"L": "레인저 (빛)", "D": "닌자 (어둠)",
			"LL": "원더러 (빛·빛)", "LD": "로그 (빛·어둠)",
			"DL": "닌자 마스터 (어둠·빛)", "DD": "나이트블레이드 (어둠·어둠)"
		}
	},
	{
		"id": "riesz", "name": "리스", "title": "바람의 왕국 창기사",
		"weapon": "장창", "tint": Color(1.0, 0.82, 0.52),
		"desc": "긴 리치의 창술과 아군 공격력 강화/적 방어력 약화 버프 전문가.",
		"base": {"hp": 135, "mp": 35, "str": 9, "agi": 9, "vit": 8, "int": 6, "spi": 8, "luk": 7},
		"specials": ["선풍창 (Lv.1)", "진공파동창 (Lv.2)", "유성창 (Lv.3)"],
		"classes": {
			"0": "아마조네스",
			"L": "발키리 (빛)", "D": "룬 메이든 (어둠)",
			"LL": "바나디스 (빛·빛)", "LD": "스타 랜서 (빛·어둠)",
			"DL": "드래곤 마스터 (어둠·빛)", "DD": "펜릴 나이트 (어둠·어둠)"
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
	"candy": {"name": "사탕", "price": 20, "desc": "HP +50 회복"},
	"chocolate": {"name": "초콜릿", "price": 65, "desc": "HP +140 회복"},
	"walnut": {"name": "마법의 호두", "price": 120, "desc": "MP +30 회복"},
	"cup_of_wishes": {"name": "천사의 성배", "price": 150, "desc": "쓰러진 동료 부활 (HP 50%)"},
	"item_seed": {"name": "신비한 씨앗", "price": 180, "desc": "여관 화분에 심어 레어 아이템 획득!"},
	"mystery_seed": {"name": "???의 씨앗", "price": 450, "desc": "2차 전직(클래스3) 필수 전직 아이템!"},
}

static func get_hero(hero_id: String) -> Dictionary:
	for h in HEROES:
		if h["id"] == hero_id:
			return h
	return HEROES[0]
