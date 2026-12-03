import pytest
from unittest.mock import MagicMock, patch
from f.api.payment_service import process_checkout # 가정 경로

# ================================================================
# Mocking 외부 의존성 (PG API, DB Client 등)
# 테스트의 안정성을 위해 모든 외부 호출은 Mock 처리합니다.
# ================================================================

@pytest.fixture(scope="module")
def mock_payment_gateway():
    """가짜 PG 게이트웨이 객체를 반환하여 결제 성공/실패를 제어합니다."""
    return MagicMock()

@pytest.fixture(scope="module")
def mock_db_client():
    """데이터베이스 클라이언트의 트랜잭션 커밋/롤백을 Mock 처리합니다."""
    mock = MagicMock()
    mock.commit.return_value = True
    mock.rollback.return_value = True
    return mock

# ================================================================
# 🟢 테스트 케이스 정의 (Test Cases)
# ================================================================

@patch('f.api.payment_service.DatabaseClient')
@patch('f.api.payment_service.PaymentGatewayService')
def test_successful_checkout(mock_pg, mock_db, mock_payload):
    """[성공] 정상적인 결제 및 트랜잭션 커밋 시나리오."""
    # PG 성공 Mock 설정: 유효한 거래 ID와 승인 코드를 반환하도록 강제
    mock_pg.authorize_payment.return_value = {"status": "APPROVED", "transaction_id": "TX12345"}
    
    # 테스트 실행
    result = process_checkout(mock_payload)

    # 검증 (Assertions): PG 호출이 성공적으로 이루어졌는지, DB 커밋이 발생했는지 확인
    assert result["success"] is True
    assert mock_pg.authorize_payment.called_once() # PG가 한 번 호출되었어야 함
    mock_db.commit.assert_called_once()          # 트랜잭션은 반드시 커밋되어야 함
    mock_db.rollback.assert_not_called()         # 롤백은 발생해서는 안 됨

@patch('f.api.payment_service.DatabaseClient')
@patch('f.api.payment_service.PaymentGatewayService')
def test_pg_declined_failure(mock_pg, mock_db, mock_payload):
    """[실패] PG사에서 카드 거절 등 결제 승인 실패 시나리오."""
    # PG Mock 설정: 'DECLINED' 상태를 반환하도록 강제
    mock_pg.authorize_payment.return_value = {"status": "DECLINED", "error_code": "INSUF_FUNDS"}
    
    # 테스트 실행
    result = process_checkout(mock_payload)

    # 검증: 실패 플래그 확인 및 롤백 로직 강제 호출 검증
    assert result["success"] is False
    assert "DECLINED" in str(result["error"]) # 에러 메시지에 거절 사유가 포함되어야 함
    mock_pg.authorize_payment.called_once()
    mock_db.rollback.assert_called_once()         # 실패 시 트랜잭션은 반드시 롤백되어야 함
    mock_db.commit.assert_not_called()

@patch('f.api.payment_service.DatabaseClient')
@patch('f.api.payment_service.PaymentGatewayService')
def test_timeout_failure(mock_pg, mock_db, mock_payload):
    """[실패] 외부 API 호출 시 타임아웃 또는 네트워크 오류 발생 시나리오."""
    # PG Mock 설정: Timeout 예외를 강제로 발생시킵니다.
    mock_pg.authorize_payment.side_effect = TimeoutError("External API timeout.")
    
    # 테스트 실행
    result = process_checkout(mock_payload)

    # 검증: 실패 플래그 확인 및 롤백 로직 강제 호출 검증
    assert result["success"] is False
    assert "TIMEOUT" in str(result["error"]) # 에러 메시지에 타임아웃 정보가 포함되어야 함
    mock_pg.authorize_payment.called_once()
    mock_db.rollback.assert_called_once()

@patch('f.api.payment_service.DatabaseClient')
@patch('f.api.payment_service.PaymentGatewayService')
def test_invalid_data_validation(mock_pg, mock_db):
    """[실패] 필수 입력 데이터가 누락되거나 형식이 잘못된 경우 시나리오."""
    # 테스트를 위해 유효성 검사 실패를 강제하는 더미 Payload 사용 (PG 호출 전에 걸러져야 함)
    invalid_payload = {"amount": 0, "user_id": None} 
    
    # PG는 절대 호출되어서는 안 됩니다. (Pre-validation failure)
    result = process_checkout(invalid_payload)

    # 검증: 데이터 유효성 실패 플래그 확인 및 DB/PG가 전혀 건드려지지 않았는지 확인
    assert result["success"] is False
    assert "INVALID DATA" in str(result["error"]) # 메시지에 어떤 데이터가 잘못되었는지 명시되어야 함
    mock_pg.authorize_payment.assert_not_called() # PG 호출 자체가 불가능해야 함
    mock_db.commit.assert_not_called()
    mock_db.rollback.assert_not_called()

# ================================================================
# Mock Payload 정의 (가정)
# ================================================================
def mock_payload():
    """테스트에 사용될 유효한 결제 페이로드 구조를 반환합니다."""
    return {
        "user_id": "test_user_123", 
        "amount": 9700, # $97.00 (가정)
        "payment_method": {"type": "card", "token": "valid_token"}
    }