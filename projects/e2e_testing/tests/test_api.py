import pytest
from fastapi import FastAPI
# main 모듈에서 app 객체를 임포트하여 테스트 환경에 로드합니다.
from backend.main import app, ConversionAttempt

client = FastAPI().dependency_overrides[app].get("default") # 실제로는 uvicorn test client를 사용해야 하지만, 구조 설정을 위해 이렇게 가정합니다.

# NOTE: 실제 환경에서는 'pytest-fastapi' 라이브러리를 사용하여 클라이언트를 초기화하는 것이 표준입니다.
# 여기서는 main 모듈의 app 객체를 활용하여 테스트 코드를 작성합니다.

@pytest.fixture(scope="module")
def client_test():
    """FastAPI 애플리케이션을 위한 테스트 클라이언트 제공."""
    from fastapi.testclient import TestClient
    return TestClient(app)

# -------------------------- [Test Case: Success Flow] --------------------------- #
def test_successful_conversion_milestone(client_test):
    """Level 2 Milestone 달성 시나리오 테스트 (Disclaimers만 수락)."""
    data = {
        "user_id": "user-123",
        "step": "Pricing",
        "is_disclaimer_accepted": True,
        "attempted_value": 97.00, # $97 가격대 가정
        "source_campaign": "spring_sale_q2"
    }
    response = client_test.post("/api/v1/conversion_attempt", json=data)
    assert response.status_code == 200
    assert response.json()["success"] == True
    assert "MILESTONE_COMPLETE" in response.json()["status_code"]

def test_successful_full_purchase(client_test):
    """최종 구매 단계에서 높은 가치($197+)로 성공하는 시나리오 테스트."""
    data = {
        "user_id": "user-456",
        "step": "Purchase",
        "is_disclaimer_accepted": True, # 법적 동의 필수
        "attempted_value": 197.00,
        "source_campaign": "high_risk_lead"
    }
    response = client_test.post("/api/v1/conversion_attempt", json=data)
    assert response.status_code == 200
    assert response.json()["success"] == True
    assert "TXN-" in response.json()["transaction_id"]

# -------------------------- [Test Case: Failure Flow] --------------------------- #
def test_failure_no_disclaimer(client_test):
    """법적 동의(Disclaimer)가 누락된 상태에서 구매를 시도하는 경우 (게이트키핑 실패)."""
    data = {
        "user_id": "user-789",
        "step": "Purchase",
        "is_disclaimer_accepted": False, # 핵심 failure point
        "attempted_value": 100.00,
        "source_campaign": "unqualified_lead"
    }
    response = client_test.post("/api/v1/conversion_attempt", json=data)
    assert response.status_code == 403 # HTTP 403 Forbidden 기대
    assert "Access Denied: Must accept Disclaimer before purchase." in response.json()["detail"]

def test_failure_invalid_funnel_step(client_test):
    """유효하지 않은 Funnel 단계명을 입력하는 경우 (Validation 실패)."""
    data = {
        "user_id": "user-bad",
        "step": "UNKNOWN_STAGE", # 잘못된 값
        "is_disclaimer_accepted": True,
        "attempted_value": 50.00,
        "source_campaign": "test_fail"
    }
    response = client_test.post("/api/v1/conversion_attempt", json=data)
    # Pydantic이 직접 Validation Error를 발생시켜야 하므로, FastAPI의 HTTPException 코드가 아닌 422 Unprocessable Entity가 나올 수 있음.
    assert response.status_code == 422 # Pydantic validation failure code

def test_failure_negative_value(client_test):
    """구매 금액이 음수인 경우 (Validation 실패)."""
    data = {
        "user_id": "user-neg",
        "step": "Pricing",
        "is_disclaimer_accepted": True,
        "attempted_value": -5.00, # Pydantic gt=0에 걸림
        "source_campaign": "test_fail"
    }
    response = client_test.post("/api/v1/conversion_attempt", json=data)
    assert response.status_code == 422