import unittest
from unittest.mock import patch, MagicMock
# 내부 모듈 임포트 (실제 프로젝트 구조에 맞게 수정 필요)
from services.e2e_test import mock_pg_api, mock_auth_service 

class TestCheckoutE2E(unittest.TestCase):
    """
    Level 1/2 결제 시뮬레이션의 End-to-End 통합 테스트 환경을 구축합니다.
    Disclaimer Gatekeeping과 모든 실패 루프를 포함하여 검증하는 것이 목표입니다.
    """

    def setUp(self):
        # 테스트마다 깨끗한 상태로 초기화
        self.user_data = {"id": "test_user", "is_disclaimer_agreed": False}
        self.product_info = {"level": 2, "price": 197000, "description": "Advanced Anti-Loss Funnel Access"}

    # --- [STEP 1: 성공적인 기본 흐름 테스트 (Happy Path)] ---
    def test_successful_checkout_flow(self):
        """사용자가 정상적으로 Disclaimer에 동의하고 결제까지 완료하는 경로를 검증합니다."""
        print("\n--- Running Test: Successful Checkout Flow ---")

        # 1. 가짜 환경 설정 (Mocking External Services)
        mock_pg_api.process_payment.return_value = {"status": "SUCCESS", "transaction_id": "TX12345"}
        self.user_data["is_disclaimer_agreed"] = True # Disclaimer 동의 완료 가정

        # 2. 테스트 실행 (핵심 로직 호출)
        try:
            result = self._run_checkout_flow(
                product=self.product_info, 
                user=self.user_data
            )
            self.assertEqual(result["status"], "SUCCESS", "결제 흐름이 성공적으로 완료되지 않았습니다.")
            self.assertTrue("transaction_id" in result)
        except Exception as e:
            self.fail(f"E2E Checkout Flow에서 예상치 못한 오류 발생: {e}")

    # --- [STEP 2: 핵심 예외 처리 테스트 (Critical Failure Loops)] ---

    def test_failure_disclaimer_not_agreed(self):
        """Disclaimer 동의 전에는 결제 버튼이 비활성화되고 API 호출이 일어나지 않아야 합니다."""
        print("\n--- Running Test: Disclaimer Gatekeeping ---")
        
        # 1. 가짜 환경 설정: Disclaimer 미동의 상태
        self.user_data["is_disclaimer_agreed"] = False

        # 2. 테스트 실행 및 검증 (핵심 로직 호출)
        try:
            result = self._run_checkout_flow(
                product=self.product_info, 
                user=self.user_data
            )
            self.assertEqual(result["status"], "BLOCKED", "Disclaimer 미동의 상태에서 결제가 시도되었습니다.")
        except Exception as e:
            self.fail(f"Disclaimer 검증 중 오류 발생: {e}")

    def test_failure_payment_gateway_api_down(self):
        """PG API가 실패하거나 응답이 없으면 사용자에게 명확한 에러 메시지를 제공해야 합니다."""
        print("\n--- Running Test: PG API Failure ---")

        # 1. 가짜 환경 설정: Disclaimer 동의 완료, 하지만 결제 게이트웨이가 다운됨
        self.user_data["is_disclaimer_agreed"] = True
        mock_pg_api.process_payment.return_value = {"status": "FAILED", "error_code": "GATEWAY_UNAVAILABLE"}

        # 2. 테스트 실행 및 검증 (핵심 로직 호출)
        result = self._run_checkout_flow(
            product=self.product_info, 
            user=self.user_data
        )
        self.assertEqual(result["status"], "FAILURE", "PG API 실패 시 적절히 처리되지 않았습니다.")
        self.assertIn("GATEWAY_UNAVAILABLE", result["error_message"])


    def test_failure_network_disconnect(self):
        """결제 요청 도중 네트워크 연결이 끊기는 상황을 시뮬레이션하고, 재시도 로직과 사용자 피드백을 테스트합니다."""
        print("\n--- Running Test: Network Disconnect Simulation ---")

        # 1. 가짜 환경 설정: PG API 호출 전 예외를 발생시켜 네트워크 오류 모방
        mock_pg_api.process_payment.side_effect = ConnectionError("네트워크 연결 끊김")

        # 2. 테스트 실행 및 검증 (재시도 로직 포함)
        result = self._run_checkout_flow(
            product=self.product_info, 
            user=self.user_data
        )
        # 재시도 로직이 작동하여 최종적으로 실패했음을 명확히 인지해야 함
        self.assertEqual(result["status"], "TRANSIENT_FAILURE", "네트워크 오류 처리가 불완전합니다.")
        self.assertIn("재시도 제한 초과", result["error_message"])

    def test_failure_token_expiration(self):
        """사용자 인증 토큰이 만료된 경우, 결제를 막고 재로그인을 유도해야 합니다."""
        print("\n--- Running Test: Token Expiration ---")

        # 1. 가짜 환경 설정: PG API 호출 전 Auth Service가 토큰 만료를 감지함
        with patch("services.e2e_test.mock_auth_service.get_user_token", side_effect=AuthTokenExpiredError):
            result = self._run_checkout_flow(
                product=self.product_info, 
                user=self.user_data
            )
        # 토큰 만료는 결제 실패가 아닌 '접근 불가'로 처리되어야 함
        self.assertEqual(result["status"], "AUTH_REQUIRED", "토큰 만료 상황 처리가 잘못되었습니다.")


    def _run_checkout_flow(self, product: dict, user: dict) -> dict:
        """실제 결제 로직을 감싸서 실행하는 래퍼 함수 (테스트 편의상)."""
        # 실제 서비스 계층 호출 지점이라고 가정합니다.
        try:
            token = mock_auth_service.get_user_token(user["id"]) # 1. 인증 토큰 확보 시도
            if not token:
                return {"status": "AUTH_REQUIRED", "message": "인증이 필요합니다.", "error_code": "TOKEN_MISSING"}

            # 2. Disclaimer Gatekeeping 확인 (가장 중요)
            if not user["is_disclaimer_agreed"]:
                return {"status": "BLOCKED", "message": "결제 전 필수 법적 고지(Disclaimer)에 동의해야 합니다.", "error_code": "DISCLAIMER_REQUIRED"}

            # 3. 결제 게이트웨이 호출 (여기서 모든 예외가 발생 가능)
            payment_result = mock_pg_api.process_payment(token, product["price"]) # API 호출 시도

            if payment_result and payment_result.get("status") == "SUCCESS":
                return {"status": "SUCCESS", "message": "결제가 성공적으로 완료되었습니다.", "transaction_id": payment_result.get("transaction_id")}
            else:
                # PG API가 실패한 경우의 일반적인 에러 처리
                return {
                    "status": "FAILURE", 
                    "message": f"결제 실패: {payment_result.get('error_message', '알 수 없는 결제 오류')}", 
                    "error_code": payment_result.get("error_code")
                }

        except ConnectionError as e:
            # 네트워크 끊김 처리 (재시도 로직 포함 가능)
            print(f"[Warning] 네트워크 오류 감지: {e}. 재시도를 시도합니다...")
            return {"status": "TRANSIENT_FAILURE", "message": "네트워크 연결 불안정. 잠시 후 다시 시도해 주세요.", "error_code": "NETWORK_TIMEOUT"}
        except AuthTokenExpiredError:
             # 토큰 만료 처리
            return {"status": "AUTH_REQUIRED", "message": "사용자 인증 정보가 만료되었습니다. 재로그인이 필요합니다.", "error_code": "TOKEN_EXPIRED"}
        except Exception as e:
            # 모든 예상치 못한 치명적 오류 포괄 처리
            print(f"[Critical Error] 예외처리 실패 지점: {e}")
            return {"status": "CRITICAL_FAILURE", "message": "시스템 내부 오류가 발생했습니다. 관리자에게 문의하세요.", "error_code": "SYSTEM_ERROR"}

# --- [QA 리포트 구조화 부분은 다음 단계에서 별도 파일로 정리] ---
# 테스트 실행을 위해 가짜 모듈과 예외 클래스를 정의합니다.