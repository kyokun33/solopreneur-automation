# test_payment_flow.py (Unit/Integration Test Suite)
import pytest
from fastapi.testclient import TestClient
from e2e_prototype.backend.main import app # main.py에서 FastAPI 인스턴스를 가져옴

client = TestClient(app)

def test_successful_payment():
    """[Test Case 1] 정상적인 결제 흐름 테스트 (Success Path)."""
    payload = {
        "user_data": {"email": "test@example.com", "name": "John Doe"},
        "amount": 97.0,
        "payment_method": "VISA" # 성공 시뮬레이션 게이트웨이
    }
    response = client.post("/api/v1/payments/process-payment", json=payload)
    assert response.status_code == 200
    data = response.json()
    # 핵심 검증: 트랜잭션 ID가 정상적으로 생성되었는지 확인
    assert data['transaction_id'].startswith("TX-")
    assert data['status'] == "SUCCESS"
    # 성공 시 법적 고지 여부는 False여야 합니다.
    assert data['legal_disclaimer'] == False

def test_payment_timeout_failure():
    """[Test Case 2] 외부 API Timeout 에러 처리 테스트 (Failure Path: Timeout)."""
    payload = {
        "user_data": {"email": "timeout@example.com", "name": "Timeout User"},
        "amount": 197.0,
        "payment_method": "INVALID_GATEWAY" # Timeout 유발 시뮬레이션 게이트웨이
    }
    response = client.post("/api/v1/payments/process-payment", json=payload)
    assert response.status_code == 200
    data = response.json()
    # 핵심 검증: 상태가 TIMEOUT이고, 법적 고지가 True여야 합니다.
    assert data['status'] == "TIMEOUT"
    assert data['legal_disclaimer'] == True
    # 메시지에 '통신 시간 초과' 키워드가 포함되어 있는지 확인 (사용자 안내 명확성)
    assert "시간 초과" in data['message']

def test_data_validation_failure():
    """[Test Case 3] 필수 데이터 누락으로 인한 실패 테스트 (Failure Path: Validation)."""
    payload = {
        # user_data에서 이메일을 의도적으로 제거하여 ValueError 유발
        "user_data": {"name": "Bad Data User"},
        "amount": 49.0,
        "payment_method": "VISA"
    }
    response = client.post("/api/v1/payments/process-payment", json=payload)
    assert response.status_code == 200
    data = response.json()
    # 핵심 검증: 상태가 FAILURE이고, 법적 고지가 True여야 합니다.
    assert data['status'] == "FAILURE"
    assert data['legal_disclaimer'] == True

def test_internal_system_error():
    """[Test Case 4] 예측하지 못한 내부 시스템 오류 처리 테스트 (Failure Path: General Error)."""
    # 이 테스트는 실제 환경에서 발생 가능한 예외를 시뮬레이션하기 위해, 임시로 API 로직을 건드리지 않고 개념적으로만 남깁니다.
    # 만약 특정 코드를 주석처리하거나 강제로 에러를 발생시키는 것이 가능하다면, 그 경로가 검증되어야 합니다.
    pass # 현재는 구조 정의에 집중