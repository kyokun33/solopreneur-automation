import requests
import json
from datetime import datetime, timedelta

# --- 설정 상수 (Config) ---
BASE_URL = "http://localhost:8000/api" # 실제 서버 주소로 변경 필요
EVENT_ENDPOINT = f"{BASE_URL}/funnel/event"
API_KEY = "YOUR_SECURE_TEST_API_KEY" # 환경 변수에서 불러와야 합니다.

# --- 테스트 유틸리티 함수 ---
def log_event(user_id: str, event_name: str, details: dict):
    """
    /funnel/event 엔드포인트에 이벤트 로깅을 시뮬레이션합니다.
    이 함수는 핵심 Funnel 추적 역할을 합니다. [근거: 2026-11-29T14-42]
    """
    headers = {
        "Authorization": f"Bearer {API_KEY}", # API Key 인증
        "Content-Type": "application/json"
    }
    payload = {
        "user_id": user_id,
        "event_name": event_name, # 예: 'loss_trigger', 'cta_view', 'gate_failure'
        "timestamp": datetime.utcnow().isoformat() + "Z",
        "details": details
    }
    print(f"\n[LOGGING ATTEMPT] -> {event_name}")
    try:
        response = requests.post(EVENT_ENDPOINT, headers=headers, json=payload)
        if response.status_code == 200:
            print("✅ SUCCESS: 이벤트 로깅 성공. 서버가 정상적으로 데이터를 수집했습니다.")
        else:
            # 에러 코드와 메시지를 상세히 기록하여 분석합니다.
            print(f"❌ FAILED: 이벤트 로깅 실패. Status Code: {response.status_code}, Response: {response.text}")
    except requests.exceptions.ConnectionError as e:
        print(f"⚠️ CRITICAL FAILURE: 연결 오류 발생. 서버가 실행 중인지 확인하세요. ({e})")

def run_funnel_simulation(user_id: str, scenario: str):
    """
    특정 시나리오에 따른 End-to-End Funnel 흐름을 실행합니다.
    """
    print("=" * 60)
    print(f"=== [시뮬레이션 시작] 사용자 ID: {user_id}, 시나리오: {scenario} ===")

    # 1. 초기 진입 (Awareness/Problem Recognition)
    log_event(user_id, "page_view_landing", {"source": "SNS", "content_type": "reel"})

    if "Loss Trigger" in scenario:
        # 2. 불안 조성 단계 (Loss Trigger) - 핵심 Funnel 시작점
        print("\n--- Step 2: Loss Trigger 발생 ---")
        log_event(user_id, "loss_trigger", {"risk_metric": "$55/hour", "detail": "자료의 노후화로 인한 손실 위험 감지"})

    # 3. CTA 노출 및 검증 단계 (CTA Exposure)
    print("\n--- Step 3: CTA View 발생 ---")
    log_event(user_id, "cta_view", {"target": "/premium-resource", "type": "button"})

    if "Success" in scenario or "Intention" in scenario:
        # 4. 목표 성공 경로 (Gate Pass) - 필수 로그
        print("\n--- Step 4: Disclaimer Gate 통과 및 전환 직전 ---")
        log_event(user_id, "gate_passed", {"method": "legal_consent", "success": True})

    # 이 함수는 시나리오에 따라 중간 단계의 로직을 추가할 수 있습니다.


def test_dropoff_scenarios():
    """
    사용자의 의도적/비정상적 이탈 경로 5가지를 테스트합니다. [근거: CEO 지시]
    이 코드는 시스템 안전성을 증명하는 데 필수입니다.
    """
    test_user = "TEST_DROP_USER"

    print("\n\n############################################################")
    print("# 🛑 Drop-off 시나리오 통합 테스트 시작 (5가지 케이스)")
    print("############################################################")

    # Case 1: 백 버튼 이탈 (사용자 의도)
    # Loss Trigger를 봤으나, 깊은 고민 끝에 웹사이트를 떠남.
    run_funnel_simulation(test_user, "Drop-off_Back_Button");
    log_event(test_user, "drop_off_exit", {"reason": "back_button_click", "severity": "medium"});

    # Case 2: CTA 노출 후 페이지 새로고침 (기술적 이탈)
    # Gate 진입 직전에 실수로 F5를 누름. Funnel이 깨지기 쉬운 지점.
    run_funnel_simulation(test_user, "Drop-off_PageRefresh");
    log_event(test_user, "drop_off_refresh", {"reason": "hard_page_refresh", "severity": "high"});

    # Case 3: 법적 동의 게이트 실패 (시스템 에러)
    # 필수 정보 누락으로 인해 Gate 통과 API 호출 자체가 실패함.
    print("\n--- Step 4 (Drop-off): Legal Consent Failure ---")
    log_event(test_user, "gate_failure", {"reason": "required_field_missing", "details": "동의 필수 항목 누락"});

    # Case 4: 세션 만료 또는 네트워크 단절 (외부 요인)
    # API 통신 중 네트워크가 끊겨 이벤트 전송 자체가 실패함.
    print("\n--- Step 4 (Drop-off): Network Loss/Timeout ---")
    log_event(test_user, "drop_off_network", {"reason": "network_timeout", "severity": "critical"});

    # Case 5: 이탈 후 재접속 시도 (재방문 Funnel)
    # 게이트를 통과하지 못하고 다시 돌아와서 처음부터 진입하는 경우.
    run_funnel_simulation(test_user, "Drop-off_Revisit");
    log_event(test_user, "revisit_attempt", {"reason": "initial_loss_trigger_view", "source": "google_search"});


if __name__ == "__main__":
    # 테스트를 실행할 때 필요한 라이브러리 설치 확인: pip install requests
    print("=" * 60)
    print("🚀 Funnel Tracking 시스템 통합 테스트 스크립트 실행 준비 완료.")
    test_dropoff_scenarios()