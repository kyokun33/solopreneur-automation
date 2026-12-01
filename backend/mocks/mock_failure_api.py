import json
from unittest.mock import MagicMock, patch

# API 응답을 강제하는 Mock Service Layer
class MockTransactionService:
    """
    실제 트랜잭션 서비스 호출 대신, 특정 실패 시나리오를 모킹하여 반환합니다.
    E2E 테스트에서 시스템 오류(403 Forbidden 등) 상태를 재현하는 것이 목적입니다.
    """

    @staticmethod
    def mock_transaction(user_data: dict, payment_method: str):
        # 1. 법적 동의 유효성 검증 모킹 (가장 중요)
        if user_data.get('legal_consent_uuid') is None or not user_data['legal_consent_uuid'].startswith("UUID-"):
            return {
                "status": "failure",
                "http_code": 403,
                "error_message": "Legal Consent UUID가 필수입니다. 트랜잭션은 법적 동의 없이는 진행할 수 없습니다.",
                "details": {"required": ["legal_consent_uuid"], "reason": "Loss Aversion Funnel 작동 필요"},
            }

        # 2. 결제 게이트웨이 실패 모킹 (Payment Gateway Failure)
        if payment_method == "INVALID_GATEWAY":
             return {
                "status": "failure",
                "http_code": 500,
                "error_message": "결제 게이트웨이 연결 오류입니다. PG사에 문의해주세요.",
                "details": {"gateway": payment_method, "retryable": True},
            }

        # 3. 시스템 자체 오류 모킹 (Internal Server Error)
        if user_data.get("is_system_error"):
            return {
                "status": "failure",
                "http_code": 500,
                "error_message": "서버 백엔드 처리 중 예상치 못한 시스템 오류가 발생했습니다.",
                "details": {"component": "Backend Core", "trace_id": "SYS-FAIL-123"},
            }

        # 성공 시나리오 (테스트용)
        return {
            "status": "success",
            "http_code": 200,
            "transaction_id": "TXN-" + str(hash(user_data)),
            "message": "트랜잭션이 성공적으로 완료되었습니다."
        }

# 이 MockService는 E2E 테스트 환경에서 사용되며, 실제 서비스 로직을 대체합니다.
mock_service = MockTransactionService()

if __name__ == "__main__":
    print("Mock Transaction Service Loaded. Ready for testing.")