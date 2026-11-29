import unittest
from unittest.mock import MagicMock, patch

# ==============================================================================
# 1. Mock Payment Gateway (Failure Loop Prevention Focus)
# 실제 PG 연동 대신, 다양한 실패 시나리오를 재현하여 시스템의 안정성을 검증합니다.
class MockPaymentGateway:
    """
    PG 게이트웨이와 상호작용하는 모의 객체. 모든 성공/실패 경로를 테스트합니다.
    """
    def __init__(self, transaction_id):
        self.transaction_id = transaction_id

    def attempt_payment(self, amount: float, token: str) -> dict:
        print(f"\n[Mock PG] 💳 {amount:.2f} 결제를 시도합니다...")

        # 테스트 케이스에 따라 의도적으로 실패를 유발할 수 있도록 설계
        if "fail_network" in token:
            raise ConnectionError("API Timeout or Network Disconnection.") # 네트워크 오류 모의
        elif "fail_declined" in token:
            return {"success": False, "code": "DECLINE", "message": "Insufficient funds. Card declined."} # 결제 거부 모의
        elif "fail_api" in token:
             # 서버 측 에러를 시뮬레이션 (500 Internal Server Error 등)
            raise Exception("Payment Service Unavailable (HTTP 503).")
        else:
            return {"success": True, "code": "APPROVED", "transaction_id": self.transaction_id}

# ==============================================================================
# 2. E2E Orchestrator Core Logic (State Management Focus)
class LossScorecardOrchestrator:
    """
    손실 점수 산출 및 결제 플로우의 전체 흐름을 관리합니다.
    모든 단계는 반드시 순차적이고, 실패 시 다음 단계로 진행하지 않도록 설계되었습니다.
    """
    def __init__(self, user_data: dict):
        self.user_data = user_data
        self.is_disclaimer_accepted = False
        self.calculated_loss_amount = 0.0

    # Step A-1: 법적 동의 확인 (Disclaimer Check)
    def check_disclaimer(self, accepted: bool):
        """이용약관 및 환불 불가 원칙에 대한 사용자 동의를 체크합니다."""
        if not accepted:
            print("[🚨 E2E FAIL] ❌ Disclaimer 미동의. 서비스 사용을 중단합니다.")
            return False # 상태 전이 차단
        else:
            self.is_disclaimer_accepted = True
            print("[✅ E2E PASS] ✅ Disclaimer 동의 완료. 다음 단계로 진행 가능합니다.")
            return True

    # Step A-2: 손실 점수 계산 (Loss Calculation)
    def calculate_loss(self, time_spent: float, risk_factor: dict) -> bool:
        """
        손실 Scorecard 로직을 실행하고 예상 비용을 산출합니다.
        [근거: 2026-08-30] Loss Rate: $55/hour 고정값 사용 원칙 반영
        """
        if not self.is_disclaimer_accepted:
            print("[⚠️ E2E WARNING] Disclaimer가 동의되지 않아 손실 계산을 건너뜁니다.")
            return False

        # 핵심 로직 (예시): 시간당 손실률 * 총 사용 시간 + 리스크 패널티 합산
        LOSS_RATE = 55.0 # $55/hour [근거: Self-RAG]
        base_loss = LOSS_RATE * time_spent

        # 리스크 계수(Risk Factor) 반영 (예시: AI 규제 위험 등)
        risk_penalty = risk_factor.get("ai_reg_impact", 0.0)
        self.calculated_loss_amount = base_loss + risk_penalty
        print(f"[✅ E2E PASS] ✅ 손실 점수 산출 완료. 예상 비용: ${self.calculated_loss_amount:.2f}")
        return True

    # Step A-3: 결제 시도 (Payment Attempt)
    def attempt_checkout(self, gateway: MockPaymentGateway, payment_token: str) -> bool:
        """
        산출된 손실 금액을 가지고 실제 PG 모의 게이트웨이에 결제를 요청합니다.
        """
        if not self.calculated_loss_amount or self.calculated_loss_amount <= 0:
            print("[⚠️ E2E FAIL] 🛑 결제할 유효한 손실 점수가 산출되지 않았습니다.")
            return False

        try:
            # Mock Gateway 사용
            result = gateway.attempt_payment(self.calculated_loss_amount, payment_token)

            if result and result.get("success"):
                print(f"[✨ E2E SUCCESS] 🏆 결제 성공! 거래 ID: {result['transaction_id']}")
                return True
            else:
                # PG가 '성공' 응답은 했지만, 비즈니스 로직상 실패한 경우 (예: 잔액 부족)
                print(f"[❌ E2E FAIL] 🛑 결제 거부됨. 사유: {result.get('message', '알 수 없음')}")
                return False

        except ConnectionError as e:
            # 네트워크/통신 실패 시나리오 처리 (가장 중요한 Failure Loop 방지)
            print(f"[🚨 E2E CRITICAL FAIL] 🔴 통신 오류 발생: {e}. 사용자에게 재시도 안내 필수.")
            return False
        except Exception as e:
             # 예상치 못한 모든 에러를 잡아냄
            print(f"[💥 E2E FATAL FAIL] 💀 치명적인 서버 내부 오류 발생: {type(e).__name__}: {str(e)}. 시스템 관리자에게 즉시 보고.")
            return False

    def run_full_flow(self, gateway: MockPaymentGateway, payment_token: str):
        """전체 흐름을 실행하는 통합 테스트 메서드."""
        print("================================================")
        print("🔥 Loss Scorecard E2E Full Flow Test 시작 🔥")

        # 1. Disclaimer Check (A-1)
        if not self.check_disclaimer(self.user_data['accept_disclaimer']):
            return False # 여기서 종료해야 함

        # 2. Loss Calculation (A-2)
        if not self.calculate_loss(self.user_data['time_spent'], self.user_data['risk_factor']):
            return False # 계산 실패 시 결제 불가

        # 3. Payment Attempt (A-3)
        success = self.attempt_checkout(gateway, payment_token)
        print("================================================")
        return success


# ==============================================================================
# 3. Test Suite Definition (Master Critical Path Checklist 커버)

class TestLossScorecardE2ELogic(unittest.TestCase):
    """
    Master Critical Path Checklist의 A-1 ~ A-4까지를 검증하는 테스트 스위트입니다.
    각 케이스는 특정 실패/성공 루프에 초점을 맞춥니다.
    """

    def test_a1_successful_happy_path(self):
        """A-1: 성공적인 플로우 - 동의 -> 계산 -> 결제 성공 (Happy Path)"""
        print("\n--- TEST CASE A-1: Happy Path ---")
        user = {'accept_disclaimer': True, 'time_spent': 2.5, 'risk_factor': {"ai_reg_impact": 50.0}}
        gateway = MockPaymentGateway("TXN_SUCCESS_123")
        # 토큰은 성공을 가정 (fail 패턴 없음)
        self.assertTrue(LossScorecardOrchestrator(user).run_full_flow(gateway, "valid_token"))

    def test_a2_disclaimer_failure_preventative_stop(self):
        """A-1 실패 루프 테스트: Disclaimer 미동의 시 결제 및 계산을 막아야 함."""
        print("\n--- TEST CASE A-2: Disclaimer Failure Stop ---")
        user = {'accept_disclaimer': False, 'time_spent': 5.0, 'risk_factor': {"ai_reg_impact": 100.0}}
        gateway = MockPaymentGateway("TXN_FAIL_DISCLAIMER")
        # 결과가 False여야 함 (진행 중단)
        self.assertFalse(LossScorecardOrchestrator(user).run_full_flow(gateway, "valid_token"))

    def test_a3_payment_decline_failure_handling(self):
        """A-3 실패 루프 테스트: PG가 결제를 거부할 경우 (Insufficient Funds) 처리."""
        print("\n--- TEST CASE A-3: Payment Decline ---")
        user = {'accept_disclaimer': True, 'time_spent': 1.0, 'risk_factor': {"ai_reg_impact": 0.0}}
        gateway = MockPaymentGateway("TXN_FAIL_DECLINE"); # 모의 객체에 failure 패턴을 넣음
        # 결제는 실패해야 하지만, 시스템은 정상 종료되어야 함 (False 반환)
        self.assertFalse(LossScorecardOrchestrator(user).run_full_flow(gateway, "fail_declined_token"))

    def test_a4_network_failure_retryable_error(self):
        """A-3 실패 루프 테스트: 네트워크 연결 에러 발생 시 재시도 로직을 가정해야 함."""
        print("\n--- TEST CASE A-4: Network Connection Failure ---")
        user = {'accept_disclaimer': True, 'time_spent': 1.5, 'risk_factor': {"ai_reg_impact": 20.0}}
        gateway = MockPaymentGateway("TXN_FAIL_NETWORK"); # 모의 객체에 failure 패턴을 넣음
        # 네트워크 오류가 발생하면 (ConnectionError), 시스템은 결제 실패로 처리하고 False 반환해야 함
        self.assertFalse(LossScorecardOrchestrator(user).run_full_flow(gateway, "fail_network_token"))

if __name__ == '__main__':
    # 테스트 실행 시 실제 콘솔 출력을 명확히 분리하기 위해 로거 설정 변경 필요 (실제 개발 환경 반영)
    unittest.main()