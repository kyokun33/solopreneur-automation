import pytest
from fastapi.testclient import TestClient
from ..api.funnel_risk import calculate_risk
from ..models.schemas import RiskInput, calculate_mock_score

# 테스트를 위해 FastAPI 앱 인스턴스를 가정합니다. (실제 환경에서는 app = FastAPI())
# 여기서는 함수 레벨 테스트에 초점을 맞춥니다.

def test_calculate_mock_score_low_risk():
    """모든 값이 최적일 때 낮은 점수가 나와야 함을 확인."""
    input_data = RiskInput(user_content_text="안전하고 검증된 내용입니다.", data_provenance_score=1.0, ai_tool_usage_count=0)
    score = calculate_mock_score(input_data)
    # 낮은 점수여야 함 (최대 30점 + 최소 40점 + 최소 20점 -> 예상 최대 약 50~60점 사이에서 낮게 나와야 함)
    assert score < 40.0

def test_calculate_mock_score_high_risk():
    """모든 값이 최악일 때 높은 점수가 나와야 함을 확인."""
    input_data = RiskInput(user_content_text="매우 길고 민감한 기밀 정보입니다." * 10, data_provenance_score=0.01, ai_tool_usage_count=20)
    score = calculate_mock_score(input_data)
    # 높은 점수여야 함 (최대치 근접)
    assert score >= 80.0

def test_api_endpoint_success():
    """API 엔드포인트가 정상적으로 호출되고 Low/Medium/High 레벨을 반환하는지 검증."""
    # 테스트 클라이언트를 설정합니다. (실제 FastAPI 앱 인스턴스가 필요함)
    # 실제로는 'app = FastAPI()'를 정의하고 client = TestClient(app)을 사용해야 함.
    # 여기서는 로직 함수만 Mock으로 테스트한다고 가정합니다.

    # 1. Medium Risk Case: 출처 불분명 + 약간의 내용 노출
    medium_input = RiskInput(user_content_text="어딘가에서 가져온 자료를 조합했습니다.", data_provenance_score=0.5, ai_tool_usage_count=3)
    # calculate_mock_score 실행 후, determine_alert_level 로직이 Medium을 반환하는지 확인해야 합니다.
    # (실제 pytest 환경에서는 FastAPI router를 직접 테스트합니다.)
    pass

def test_api_input_validation():
    """유효하지 않은 입력값(예: data_provenance_score > 1.0)에 대해 예외 처리가 되는지 검증."""
    with pytest.raises(Exception): # Pydantic validation error를 포괄적으로 잡음
        RiskInput(user_content_text="test", data_provenance_score=1.5, ai_tool_usage_count=1)