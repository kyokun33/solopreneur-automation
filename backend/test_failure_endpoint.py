import requests
import json
from typing import Dict

# 🚨 실제 API 엔드포인트 URL로 변경해야 합니다. (가정)
API_URL = "http://localhost:8000/api/webhooks/process"

def test_force_failure():
    """
    WebhookController의 강제 실패 상태(Failure State)를 시뮬레이션하여 테스트합니다.
    요구사항에 따라 HTTP 500과 특수 JSON 페이로드를 확인합니다.
    """
    print("="*60)
    print("[TEST START] Webhook Failure State API Call Simulation")
    print(f"Target URL: {API_URL}")
    print("="*60)

    # 강제 실패를 유발하기 위해 커스텀 헤더 추가
    headers: Dict[str, str] = {
        "Content-Type": "application/json",
        "X-Force-Fail": "true" # 이 헤더가 코다리 구현한 실패 로직을 트리거합니다.
    }

    # 가상의 웹훅 데이터 페이로드
    payload: Dict[str, any] = {
        "event_id": "test_fail_123",
        "data": {"user": "test@example.com", "value": 999},
        "timestamp": "2026-12-01T12:00:00Z"
    }

    try:
        # API 호출 실행
        response = requests.post(API_URL, headers=headers, json=payload)
        
        print(f"\n✅ Test Result Status Code: {response.status_code}")
        
        if response.status_code == 500:
            try:
                error_data = response.json()
                print("\n[SUCCESS] Expected Failure State Captured!")
                print("--- Received Error Payload ---")
                # JSON 포맷팅하여 출력 (가독성 향상)
                print(json.dumps(error_data, indent=4, ensure_ascii=False))
                print("------------------------------")

                if error_data.get('detail', {}).get('loss_warning'):
                    print("\n[✅ PASS] 법적 고지 게이트 직전 공포감 유발 페이로드 구조 확인 완료.")
                else:
                     print("[❌ FAIL] 예상했던 '손실 경고' 메시지가 페이로드에 포함되지 않았습니다. 로직 검토 필요.")

            except json.JSONDecodeError:
                print(f"[ERROR] 응답을 JSON으로 파싱할 수 없습니다. 원시 텍스트: {response.text}")
        else:
            print(f"\n[❌ FAIL] 예상했던 HTTP 500 상태 코드를 받지 못했습니다. 현재 코드 흐름 점검 필요.")

    except requests.exceptions.ConnectionError as e:
        print(f"\n🚨 [CRITICAL ERROR] API 서버 연결에 실패했습니다. (확인 사항: FastAPI 서버가 실행 중인지 확인하세요.)")
    except Exception as e:
        print(f"\n🚨 [UNEXPECTED ERROR] 테스트 중 예기치 않은 오류 발생: {e}")

if __name__ == "__main__":
    # 이 스크립트를 실행하기 전에, 반드시 FastAPI 서버가 백그라운드에서 실행되고 있어야 합니다.
    test_force_failure()