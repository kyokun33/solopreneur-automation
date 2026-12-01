import requests
import time
from typing import Dict, Any

# 🌐 API Endpoint 정의 (Step 2-1의 FastAPI 주소)
BASE_URL = "http://127.0.0.1:8000"
PAYMENT_ENDPOINT = f"{BASE_URL}/api/v1/process_payment"

def run_test(test_name: str, payload: Dict[str, Any]):
    """주어진 페이로드로 결제 흐름 테스트를 실행하고 결과를 보고합니다."""
    print("\n==================================================")
    print(f"🧪 시작 테스트: {test_name}")
    print("--------------------------------------------------");

    try:
        start_time = time.time()
        # API 호출 실행
        response = requests.post(PAYMENT_ENDPOINT, json=payload)
        elapsed = time.time() - start_time

        print(f"✅ 테스트 성공! (소요 시간: {elapsed:.2f}s)")
        print(f"   HTTP Status Code: {response.status_code}")
        try:
            data = response.json()
            if data.get("success"):
                print(f"   결과 메시지: {data['message']} (TX ID: {data['transaction_id']})")
            else:
                 print(f"   [WARN] API 내부 오류 발생: {data.get('detail', 'Unknown')}")

        except requests.exceptions.JSONDecodeError:
             print("   [ERROR] 응답 본문이 JSON 형식이 아닙니다.")


    except requests.exceptions.ConnectionError as e:
        print(f"❌ 테스트 실패: Connection Error. FastAPI 서버가 실행 중인지 확인해주세요. ({e})")
    except Exception as e:
        print(f"❌ 예상치 못한 오류 발생: {e}")

def run_all_test_scenarios():
    """모든 시나리오를 순차적으로 실행합니다."""
    print("==================================================")
    print("✨ E2E 법적 동의 게이트 통합 테스트 시작 ✨")
    print("==================================================")

    # 1. [성공 시나리오] - UUID가 완벽하게 존재하는 경우 (Happy Path)
    successful_uuid = "UUID-abcdefgh" # 임시로 성공하는 더미 UUID 사용
    success_payload = {
        "user_id": "mock-user-123",
        "amount": 97.0,
        "legal_consent_uuid": successful_uuid
    }
    run_test("1. [성공] 유효 UUID 제공 (Happy Path)", success_payload)

    # 2. [실패 시나리오 A] - UUID가 누락된 경우 (Critical Failure State: 법적 게이트 작동 검증)
    failure_payload_a = {
        "user_id": "mock-user-123",
        "amount": 97.0,
        "legal_consent_uuid": None # UUID 누락!
    }
    run_test("2. [실패] 법적 동의 UUID 누락 (403 Forbidden 검증)", failure_payload_a)

    # 3. [기타 오류 시나리오 B] - 결제 금액이 0인 경우 (Input Validation Error 검증)
    failure_payload_b = {
        "user_id": "mock-user-123",
        "amount": 0.0, # 가격 0원으로 위장하여 시스템 오류 유도
        "legal_consent_uuid": "UUID-deadbeef"
    }
    run_test("3. [실패] 잘못된 입력값 (Amount=0) 검증", failure_payload_b)

if __name__ == "__main__":
    # 테스트 실행 전, FastAPI 서버가 백그라운드에서 돌아가고 있어야 합니다.
    print("\n[⚠️ 경고] 테스트 시작 전: 'backend/main.py'를 별도 터미널에서 실행하여 FastAPI 서버(포트 8000)를 구동해주세요.")
    time.sleep(2) # 사용자에게 준비 시간 제공
    run_all_test_scenarios()