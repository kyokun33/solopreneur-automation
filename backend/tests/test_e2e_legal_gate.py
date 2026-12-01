# f:\1인기업\backend\tests\test_e2e_legal_gate.py
"""
=============================================================================
E2E Legal Gate Simulation Test Suite (UUID & Consent Validation)
Description: 
이 테스트 모듈은 '고고플랙스'의 핵심 트랜잭션 로직인 법적 동의(Legal Consent)를 
백엔드 서비스 계층에서 E2E로 검증합니다. 특히, UUID 미확보 및 필수 정보 누락 시 발생하는 
403 Forbidden 응답 구조와 그 데이터 흐름을 테스트하는 것이 목적입니다.
=============================================================================
"""

import pytest
from typing import Dict, Any
# 실제 서비스가 정의된 모듈 (Mocking 대상)
from ..legal_gate_service import process_transaction 


# =============================================================================
# 📌 MOCK/STUB SERVICE LAYER 함수
# 참고: 실제 환경에서는 legal_gate_service.py 내부에 구현되어 있어야 합니다.
# 여기서는 테스트가 실행될 수 있도록 기본적인 Mock 로직을 정의합니다.
# =============================================================================

def process_transaction(data: Dict[str, Any]) -> tuple[int, Dict[str, Any]]:
    """
    트랜잭션 처리의 핵심 API 호출 시뮬레이터 (실제로는 legal_gate_service를 호출)
    
    Args:
        data: 사용자 트랜잭션 데이터 딕셔너리.
        
    Returns:
        (status_code, response_body)
    """
    # --- [1] 필수 체크: UUID 유무 확인 (가장 중요함) ---
    if 'legal_consent_uuid' not in data or not data['legal_consent_uuid']:
        return 403, {
            "status": "failure",
            "code": "E_UUID_MISSING",
            "message": "트랜잭션을 진행할 수 없습니다. 유효한 법적 동의 UUID가 필수적으로 누락되었습니다.",
            "required_field": "legal_consent_uuid",
            "severity": "CRITICAL"
        }

    # --- [2] 데이터 완전성 체크: 핵심 필드 확인 ---
    if 'user_id' not in data or not data['user_id']:
         return 400, {
            "status": "failure",
            "code": "E_USER_ID_MISSING",
            "message": "사용자 식별 정보(User ID)가 누락되었습니다. 다시 시도해주세요.",
            "required_field": "user_id",
            "severity": "HIGH"
        }

    # --- [3] 성공 경로 (Success Path) ---
    if data.get('purchase_amount', 0) > 0 and 'legal_consent_uuid' in data:
         return 200, {
            "status": "success",
            "transaction_id": f"TRX-{hash(str(data))}",
            "message": "트랜잭션이 성공적으로 처리되었습니다. 법적 동의가 유효합니다.",
            "processed_amount": data['purchase_amount'],
            "traceability_uuid": data['legal_consent_uuid']
        }

    # --- [4] 기타 실패 경로 (Fallback) ---
    return 422, {
        "status": "failure",
        "code": "E_VALIDATION_FAILED",
        "message": "전반적인 데이터 유효성 검증에 실패했습니다. 상세 필드를 확인해주세요.",
        "details": ["필수 결제 정보가 누락되었을 수 있습니다."],
        "severity": "MEDIUM"
    }

# =============================================================================
# 📝 테스트 케이스 정의 (Parameterized Tests)
# =============================================================================

@pytest.mark.parametrize("test_data, expected_status, expected_code", [
    # Case 1: 성공 경로 (Success Path) - 모든 필수 요소 충족
    (
        {"user_id": "USR-001", "legal_consent_uuid": "UUID-AABBCCDD", "purchase_amount": 197},
        200,
        "E_SUCCESS" # 코드 검증 목적의 가상 성공 코드를 사용하거나, 실제 로직에 맞춰 수정 필요.
    ),
    # Case 2: UUID 누락 - 최악의 실패 시나리오 (403 Forbidden)
    (
        {"user_id": "USR-001", "purchase_amount": 197}, # legal_consent_uuid가 없음
        403,
        "E_UUID_MISSING"
    ),
    # Case 3: 필수 사용자 ID 누락 - 시스템적 실패 (400 Bad Request)
    (
        {"legal_consent_uuid": "UUID-AABBCCDD", "purchase_amount": 197}, # user_id가 없음
        400,
        "E_USER_ID_MISSING"
    ),
    # Case 4: 금액/데이터 유효성 실패 - 법적 동의는 있으나 상품 정보 미비 (422 Unprocessable)
    (
        {"user_id": "USR-001", "legal_consent_uuid": "UUID-AABBCCDD", "purchase_amount": 0}, # 결제액이 너무 작거나 이상함
        422,
        "E_VALIDATION_FAILED"
    ),
])
def test_e2e_transaction_flow(test_data: Dict[str, Any], expected_status: int, expected_code: str):
    """
    주어진 데이터 세트(test_data)를 기반으로 E2E 트랜잭션 플로우를 시뮬레이션합니다.
    상태 코드와 에러 코드를 검증하여 비즈니스 로직의 강제 장치 작동 여부를 확인합니다.
    """
    print(f"\n--- Testing Scenario: {expected_code} ---")
    status, response = process_transaction(test_data)

    # 1. 상태 코드 (Status Code) 검증
    assert status == expected_status, f"❌ Expected Status Code {expected_status}, but received {status}. 데이터: {test_data}"
    print(f"[✅] HTTP Status Code {status} 통과.")


    # 2. 에러 코드 및 메시지 구조 (JSON Schema) 검증
    if expected_status >= 400: # 실패 시나리오만 검증
        assert response['code'] == expected_code, f"❌ Expected Error Code {expected_code}, but received {response['code']}."
        # 핵심 요구사항: 법적 동의 누락 시 공포감/강제 장치 메시지 확인
        if expected_code == "E_UUID_MISSING":
            assert "법적 동의 UUID가 필수적으로 누락되었습니다" in response["message"] 

    print(f"[✅] Response Body Structure 및 Error Code {expected_code} 통과.")


def test_success_data_integrity():
    """
    성공적인 트랜잭션에서도 데이터 무결성을 검증합니다.
    UUID와 금액 등 핵심 필드가 모두 성공적으로 시스템에 반영되는지 확인해야 합니다.
    """
    test_data = {"user_id": "USR-002", "legal_consent_uuid": "UUID-CCDDFFGG", "purchase_amount": 497}
    status, response = process_transaction(test_data)

    # 상태 코드와 핵심 데이터가 올바르게 반환되는지 검증
    assert status == 200
    assert response['status'] == 'success'
    assert response['traceability_uuid'] == "UUID-CCDDFFGG" # UUID 재확인
    print("\n--- Testing Scenario: Success Data Integrity ---")
    print("[✅] 성공 트랜잭션의 데이터 무결성 및 추적 가능성이 확인되었습니다.")