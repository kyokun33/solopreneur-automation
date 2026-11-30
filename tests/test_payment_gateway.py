# tests/test_payment_gateway.py
"""
PaymentGatewayService의 안정성을 검증하는 단위 테스트 파일. 
모든 실패 시나리오가 적절히 처리되는지 확인합니다.
"""

import unittest
from src.services.payment_gateway_service import PaymentService, PaymentGatewayError

class TestPaymentGateway(unittest.TestCase):
    
    # --- 성공 케이스 검증 ---
    def test_successful_transaction(self):
        # Mock PG가 정상 응답을 반환하도록 설정되었다고 가정
        result = PaymentService.process_purchase({"user_id": "test"}, 100.0, "GOOD_TOKEN")
        self.assertTrue(result["success"])
        self.assertIn("transaction_id", result)

    # --- 실패 시나리오 테스트 (Failure Scenarios) ---

    def test_scenario_1_card_declined(self):
        """시나리오 1: 카드사 거절 (잔액 부족, 오류 코드 반환). 복구 불가능."""
        # Mock PG가 DECLINE_CARD 토큰을 받으면 실패 응답을 주도록 설정되어 있어야 함
        result = PaymentService.process_purchase({"user_id": "test"}, 100.0, "DECLINE_CARD")
        self.assertFalse(result["success"])
        self.assertEqual(result["pg_error_code"], "4001") # 코드 검증

    def test_scenario_2_api_timeout(self):
        """시나리오 2: 네트워크 타임아웃 (TimeoutError 발생). 재시도 로직 검증."""
        # Mock PG가 TIMEOUT 토큰을 받으면 TimeoutError를 발생시키도록 설정되어 있어야 함
        with self.assertRaises(TimeoutError):
            PaymentService._call_external_pg("TIMEOUT", 100) # _call_external_pg 자체에 예외 주입 필요

    def test_scenario_3_authentication_failure(self):
        """시나리오 3: 인증 정보 불일치 (PG가 명확히 거절). 복구 불가능."""
        # Mock PG가 AUTH_FAIL 토큰을 받으면 실패 응답을 주도록 설정되어 있어야 함
        result = PaymentService.process_purchase({"user_id": "test"}, 100.0, "AUTH_FAIL")
        self.assertFalse(result["success"])
        self.assertEqual(result["pg_error_code"], "4003")

    def test_scenario_4_system_overload_retryable(self):
        """시나리오 4: 시스템 과부하 (재시도 가능). 재시도 후 성공하는 경우까지 커버해야 함."""
        # Mock PG가 OVERLOAD 토큰을 받으면, 첫 시도는 실패(retry=True)하고 두 번째는 성공하도록 Mocking 필요.
        result = PaymentService.process_purchase({"user_id": "test"}, 100.0, "OVERLOAD_TOKEN")
        self.assertTrue(result["success"]) # 재시도 후 결국 성공함을 검증

    def test_scenario_5_anti_fraud_block(self):
        """시나리오 5: Anti-Fraud 시스템에 의한 차단. 복구 불가능."""
        # Mock PG가 FRAUD_DETECTED 토큰을 받으면 실패 응답을 주도록 설정되어 있어야 함
        result = PaymentService.process_purchase({"user_id": "test"}, 100.0, "FRAUD_DETECTED")
        self.assertFalse(result["success"])
        self.assertEqual(result["pg_error_code"], "5001")


if __name__ == '__main__':
    # 이 테스트는 실제 Mocking 환경에서 실행되어야 합니다.
    unittest.main()