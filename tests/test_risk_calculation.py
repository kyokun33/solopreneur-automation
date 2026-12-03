import pytest
from unittest.mock import MagicMock, patch
from src.services.risk_calculator_service import RiskCalculatorService, UserInputData, LegalResponse

# ------------------------------------------------------
# Fixture Setup: 테스트 전반에 걸쳐 사용할 객체 준비
# ------------------------------------------------------
@pytest.fixture
def mock_api_client():
    """가짜 API 클라이언트를 제공하여 실제 외부 호출을 막습니다."""
    return MagicMock()

@pytest.fixture
def service(mock_api_client):
    """테스트 대상 서비스 인스턴스를 반환합니다."""
    return RiskCalculatorService(api_client=mock_api_client)

# ------------------------------------------------------
# TEST CASES: 정상 흐름 (Happy Path)
# ------------------------------------------------------
def test_successful_transaction_flow(service):
    """정상적인 데이터 입력 및 API 호출 성공 시, 법적 리스크가 계산되어야 합니다."""
    user_data = UserInputData(
        user_id="test_success",
        data_points={"AI-usage": 10.5, "API-call": 5.0}, # 높은 점수를 주어 성공 유도
        session_duration_minutes=60
    )

    result = service.process_payment_attempt(user_data)

    assert result.success is True
    assert isinstance(result.data, dict)
    # 리스크 계산이 정상적으로 이루어졌는지 확인 (최소값 이상이어야 함)
    assert float(result.data['estimated_loss_usd']) >= 100.0


# ------------------------------------------------------
# TEST CASES: 실패 흐름 (Failure Path - Critical for CEO Directive)
# ------------------------------------------------------

def test_api_connection_failure_handling(service):
    """외부 API 연결이 끊겼을 때 (ConnectionError), 법적 경고 메시지를 반환하는지 검증."""
    # 입력 데이터에 실패 트리거 문자열 삽입
    user_data = UserInputData(
        user_id="fail_api", 
        data_points={"AI-usage": 10.5, "API-call": 5.0},
        session_duration_minutes=60
    )

    result = service.process_payment_attempt(user_data)

    assert result.success is False
    # 핵심 검증: 실패 시 반드시 법적 리스크 메시지가 포함되어야 함
    assert "외부 결제 게이트웨이 연결 오류 발생" in result.legal_risk_message


def test_system_internal_error_handling(service):
    """데이터 처리 중 예상치 못한 내부 시스템 예외가 발생했을 때, 법적 경고 메시지를 반환하는지 검증."""
    # 데이터 구조 자체에 의도적으로 문제를 일으켜 강제 에러 유발 (테스트 목적으로)
    user_data = UserInputData(
        user_id="fail_system", 
        data_points={"AI-usage": "invalid_float"}, # Pydantic이 처리 못할 타입으로 오염시킴
        session_duration_minutes=10
    )

    # 이 경우, 내부 로직에서 Exception을 잡도록 설계되어 있음.
    result = service.process_payment_attempt(user_data)

    assert result.success is False
    # 핵심 검증: 시스템 에러 시에도 법적 경고 메시지가 노출되어야 함
    assert "치명적 오류가 발생했습니다" in result.legal_risk_message


def test_low_risk_state_handling(service):
    """리스크 점수가 낮을 때 (Funnel 진입 조건 미달), 구매 유도를 하지 않고 경고를 출력하는지 검증."""
    user_data = UserInputData(
        user_id="low_risk", 
        data_points={"AI-usage": 1.0, "API-call": 0.5}, # 아주 낮은 점수 설정
        session_duration_minutes=1
    )

    result = service.process_payment_attempt(user_data)

    assert result.success is False
    # 핵심 검증: 법적 위험 메시지 자체가 'Funnel 진입 불필요' 경고로 대체되어야 함
    assert "리스크 점수가 낮아 Funnel 진입이 불필요" in result.legal_risk_message


# ------------------------------------------------------
# 추가 테스트 (Robustness Check)
# ------------------------------------------------------

def test_input_validation_failure(service):
     """잘못된 타입이나 누락된 필수 필드를 가진 입력 데이터가 들어왔을 때, 가장 높은 레벨에서 Catch-all 처리가 되는지 검증."""
    # UserInputData 모델이 강제하는 필드가 아니거나 잘못된 형태의 데이터를 전달했다고 가정합니다.
    # (실제로는 pytest fixtures나 타입 힌트로 막히지만, 서비스 레이어 방어를 확인)
    with patch('src.services.risk_calculator_service.UserInputData', side_effect=ValueError("Missing required field")):
        user_data = UserInputData(user_id="test", data_points={}, session_duration_minutes=0) # Mocking failure point

        result = service.process_payment_attempt(user_data)

    assert result.success is False
    # 가장 넓은 범위의 실패 상황에서도 법적 경고 메시지가 나와야 함.
    assert "사용자가 제공한 데이터 자체가 시스템 처리에 부적합합니다" in result.legal_risk_message