**
```python
# e2e_test/core_flow.py - Anti-Loss Funnel E2E Test Core Flow Orchestrator
from typing import Dict, Any

class PaymentFailureError(Exception):
    """결제 실패 및 예외 상태를 전파하는 커스텀 예외."""
    def __init__(self, message: str, failure_code: str = "GATEWAY_FAIL"):
        super().__init__(message)
        self.failure_code = failure_code

class E2ETestService:
    """
    Loss Scorecard Funnel의 End-to-End 테스트 흐름을 관리하는 서비스 클래스.
    모든 컴포넌트와 API 호출은 Mock으로 대체되며, 실제 로직 검증에 초점을 맞춥니다.
    """

    def __init__(self):
        print("[E2E Test] Initializing Anti-Loss Funnel E2E Flow...")
        # 1. 환경 설정 및 의존성 초기화 (Mock)
        self.mock_disclaimer_service = DisclaimerService()
        self.mock_payment_gateway = MockPaymentGateway()
        print("[E2E Test] Dependencies ready: Disclaimer & Payment Gateway.")

    def run_funnel_test(self, user_data: Dict[str, Any], attempt_purchase: bool) -> Dict[str, Any]:
        """
        전체 퍼널 흐름을 실행하고 결과 및 발생한 예외를 반환합니다.
        """
        print("\n" + "="*50)
        print("🚀 Starting E2E Test Run...")

        # 1. Step: 법적 고지 및 동의 (Pre-requisite Check)
        try:
            is_disclaimer_agreed = self.mock_disclaimer_service.check_and_record_consent(user_data)
            if not is_disclaimer_agreed:
                print("🚨 E2E FAILURE: Legal Disclaimer Required.")
                return {"success": False, "message": "법적 고지 및 동의가 필수입니다."}

        except Exception as e:
            # 법적 체크 자체가 실패하는 경우 (최악의 Failure State)
            error_msg = f"Critical Flow Interruption during Consent Check. Error: {e}"
            print(f"❌ CRITICAL FAILURE DETECTED: {error_msg}")
            return {"success": False, "message": "시스템 오류로 인해 진행할 수 없습니다.", "debug": error_msg}


        # 2. Step: 손실 점수 산출 (Loss Calculation)
        try:
            loss_score = self._calculate_loss_score(user_data)
            print(f"✅ Loss Score Calculated: {loss_score:.2f}. Funnel is active.")

        except Exception as e:
            # 계산 로직 자체가 깨지는 경우 (데이터 무결성 문제)
            error_msg = f"Calculation Failure. Cannot proceed with payment. Error: {e}"
            print(f"❌ CALCULATION FAILURE DETECTED: {error_msg}")
            return {"success": False, "message": "손실 점수 계산에 오류가 발생했습니다.", "debug": error_msg}


        # 3. Step: 유료 결제 시도 (Monetization Attempt)
        if attempt_purchase:
            print("\n⏳ Attempting Payment...")
            try:
                transaction_result = self.mock_payment_gateway.process_payment(user_data['id'], loss_score, "TEST_TOKEN")
                if transaction_result['status'] == 'SUCCESS':
                    return {"success": True, "message": f"Payment Success! {transaction_result['receipt']} - Funnel Complete."}
                else:
                    # Payment Gateway가 실패 코드를 반환하는 경우 (Failure Loop 발생 가능 지점)
                    raise PaymentFailureError(f"결제 거부됨. 코드: {transaction_result['code']}", transaction_result['code'])

            except PaymentFailureError as pfe:
                print(f"\n⚠️ PAYMENT FAILURE HANDLER TRIGGERED: {pfe}")
                # 여기서 Hyunbin이 정의한 '신뢰 유지' 인터페이스가 작동해야 함.
                return self._handle_payment_failure(user_data, pfe)

            except Exception as e:
                # 네트워크 문제 등 예상치 못한 시스템 에러
                error_msg = f"Unexpected System Error during Payment: {str(e)}"
                print(f"\n❌ UNEXPECTED SYSTEM FAILURE DETECTED: {error_msg}")
                return {"success": False, "message": "시스템에 알 수 없는 오류가 발생했습니다. 잠시 후 다시 시도해주세요.", "debug": error_msg}

        else:
            # 결제 없이 흐름만 테스트하는 경우
            print("\n✅ Test completed without payment attempt.")
            return {"success": True, "message": "테스트 흐름 검증 완료. (결제 건너뜀)"}


    def _calculate_loss_score(self, user_data: Dict[str, Any]) -> float:
        """모의 손실 점수 계산 로직."""
        # 실제로는 복잡한 알고리즘이 들어감. 여기서는 간단히 변수로 대체
        return 1500.0 + (len(user_data['input']) * 10)

    def _handle_payment_failure(self, user_data: Dict[str, Any], pfe: PaymentFailureError) -> Dict[str, Any]:
        """
        결제 실패 시 사용자에게 보여줄 '신뢰 유지' 및 다음 액션을 제안하는 로직. (Hyunbin의 영역 반영)
        """
        # 핵심은 절대로 "돈을 못 냈으니 안 됩니다"가 아니라,
        # "지금도 문제가 있을 수 있으니 전문가와 상담하세요."로 전환해야 함.
        if pfe.failure_code == "CARD_DECLINED":
            message = (f"💳 결제 실패: 카드사 승인 거부({pfe.failure_code}).\n"
                       f"걱정하지 마세요. 이 문제는 시스템적인 문제입니다. {user_data['input']} 데이터가 매우 민감합니다.")
        else: # 게이트웨이 오류, 서버 문제 등
            message = (f"🚨 임시 시스템 오류 발생({pfe.failure_code}).\n"
                       f"현재 저희 측에서 문제를 해결하고 있습니다. 데이터를 안전하게 보존하기 위해 잠시 후 다시 시도해주십시오.")

        return {"success": False, "message": message, "next_action": self._get_fallback_cta()}


    def _get_fallback_cta(self) -> str:
        """결제 실패 상황에서 가장 효과적인 다음 행동을 유도하는 문구."""
        # Goal: Funnel의 하단으로 사용자를 다시 끌어내리는 것이 목표.
        return "💰 무료 상담 예약하기: 지금은 결제 대신, 1:1 전문가 진단을 통해 현재 위험도를 재평가 받으세요."

# --- Mock Services ---

class DisclaimerService:
    """법적 고지 및 동의 여부를 체크하고 기록하는 모의 서비스."""
    def check_and_record_consent(self, user_data: dict) -> bool:
        print("📄 Checking Legal Disclaimer Status...")
        # 실제로는 DB나 세션에 'CONSENT_FLAG'를 저장해야 함.
        if not user_data.get('has_read_disclaimer'): # 가드 체크!
            return False
        return True

class MockPaymentGateway:
    """실제 PG와의 통신을 모의하는 서비스."""
    def process_payment(self, user_id: str, score: float, token: str) -> dict:
        print("💳 Communicating with Mock Payment Gateway...")
        # 테스트 케이스 1: 일반 성공 (Success Path)
        if score < 2000.0 and token == "TEST_TOKEN":
             return {"status": "SUCCESS", "receipt": f"TXN_{user_id}_{score}", "code": "OK"}

        # 테스트 케이스 2: 결제 실패 (Failure Path - 카드 거부 시뮬레이션)
        elif score >= 3000.0 and token == "TEST_TOKEN":
             return {"status": "FAIL", "receipt": None, "code": "CARD_DECLINED"}

        # 테스트 케이스 3: 시스템 에러 (Failure Path - 게이트웨이 문제 시뮬레이션)
        else:
             return {"status": "FAIL", "receipt": None, "code": "GATEWAY_ERROR"}


# --- 실행 및 검증 코드 ---
if __name__ == "__main__":
    """테스트 환경 구동 예시."""
    e2e_runner = E2ETestService()

    # 1. 성공 케이스 시뮬레이션 (가장 이상적인 경로)
    user_success = {"id": "UserA", "input": "data", "has_read_disclaimer": True}
    print("\n" + "#"*70)
    print("=== SCENARIO 1: SUCCESS PATH ===")
    result_success = e2e_runner.run_funnel_test(user_success, attempt_purchase=True)
    print(f"\n[FINAL RESULT - Success Path]: {result_success['message']}")

    # 2. 법적 고지 미동의 케이스 시뮬레이션 (Pre-processing Failure)
    user_no_consent = {"id": "UserB", "input": "data", "has_read_disclaimer": False}
    print("\n" + "#"*70)
    print("=== SCENARIO 2: CONSENT FAILURE PATH ===")
    result_no_consent = e2e_runner.run_funnel_test(user_no_consent, attempt_purchase=True)
    print(f"\n[FINAL RESULT - No Consent]: {result_no_consent['message']}")

    # 3. 결제 실패 케이스 시뮬레이션 (Failure Loop Prevention Test)
    user_failure = {"id": "UserC", "input": "huge_data", "has_read_disclaimer": True} # Loss Score를 높게 설정하여 실패 유도
    print("\n" + "#"*70)
    print("=== SCENARIO 3: PAYMENT FAILURE PATH (CARD DECLINED) ===")
    result_failure = e2e_runner.run_funnel_test(user_failure, attempt_purchase=True)
    print(f"\n[FINAL RESULT - Failure Path]: {result_failure['message']}")

```
**