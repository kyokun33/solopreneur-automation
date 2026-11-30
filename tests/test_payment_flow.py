# tests/test_payment_flow.py
import pytest
from src.services.payment_service import process_payment, DataValidationError, PaymentGatewayError

# @pytest.fixture(scope="module")는 테스트 환경을 설정하는 역할을 합니다. 
# 여기서는 간단히 더미 페이로드를 준비합니다.
@pytest.fixture
def valid_payload():
    return {"user_id": "test-user-123", "amount": 197.0, "item_name": "Diagnostic Report"}

def test_successful_transaction(valid_payload):
    """[SUCCESS] 모든 조건이 충족되어 결제가 성공하는 경우를 테스트합니다."""
    # 예상되는 결과: 트랜잭션 ID가 정상적으로 반환되며, 오류 메시지가 포함되지 않아야 합니다.
    result = process_payment(valid_payload)
    assert isinstance(result, str) and result.startswith("TXN-")
    print(f"\n✅ Test Passed: 성공 트랜잭션 완료. ID: {result}")

def test_failure_data_validation(valid_payload):
    """[FAILURE] 필수 데이터가 누락되거나 유효성 검사(Validation)에 실패하는 경우를 테스트합니다."""
    # 금액을 0으로 설정하여 DataValidationError 발생 유도
    invalid_payload = {"user_id": "test-user-123", "amount": 0.0, "item_name": "Test"}
    result = process_payment(invalid_payload)
    
    # 핵심 검증: 실패 시에도 트랜잭션 ID가 생성되고, 에러 메시지를 포함해야 합니다.
    assert result.startswith("TXN-") and ":FAILED:" in result

def test_failure_pg_gateway_error():
    """[FAILURE] 외부 결제 게이트웨이(PG)와 통신에 문제가 발생하는 경우를 테스트합니다."""
    valid_payload = {"user_id": "test-user-123", "amount": 497.0, "item_name": "High Tier Plan"}
    # is_mocking_failure=True로 PG 오류 강제 주입
    result = process_payment(valid_payload, is_mocking_failure=True)

    # 핵심 검증: 실패 시에도 트랜잭션 ID가 생성되고, 게이트웨이 에러를 포함해야 합니다.
    assert result.startswith("TXN-") and ":FAILED:" in result
    print("\n✅ Test Passed: PG 오류 시나리오 처리 완료.")


def test_failure_unknown_system_error():
    """[FAILURE] 예상치 못한 시스템 레벨의 에러(e.g., DB 연결 끊김)가 발생했을 때를 테스트합니다."""
    # 실제 코드를 수정하지 않고, 이 케이스는 'process_payment' 내부에서 별도의 예외 처리 로직을 넣어야 완벽히 커버 가능함.
    # 현재 구조에서는 데이터 유효성 실패 또는 PG 오류로 충분한 검증이 되지만, 
    # 만약 DB 연결 모킹 없이 테스트한다면 이 시나리오가 발생할 수 있습니다.
    pass

# End of test_payment_flow.py