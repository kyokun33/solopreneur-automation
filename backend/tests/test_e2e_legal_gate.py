import pytest
from fastapi import status
from backend.services.transaction_service import process_transaction, DUMMY_403_FAIL_BODY, DUMMY_400_FAIL_BODY

# NOTE: 실제 환경에서는 API 클라이언트 라이브러리를 사용하여 테스트합니다.
# 여기서는 함수 호출로 시뮬레이션하여 로직의 정확성을 검증합니다.


def test_successful_transaction_flow():
    """테스트 1: 모든 게 정상일 때 (200 OK) - 시스템 플로우 제어는 비활성화됨."""
    result = process_transaction(DUMMY_SUCCESS_BODY)
    assert result.success == True
    assert result.http_status == status.HTTP_200_OK
    # 성공 시, required_widgets가 빈 배열이거나 핵심 플로우 제어가 없어야 함을 검증합니다.
    assert "legal_gate" not in str(result.system_flow_control.details)


def test_failure_403_legal_gate():
    """테스트 2: 법적 동의가 없을 때 (403 Forbidden) - 핵심 플로우 강제 발동."""
    result = process_transaction(DUMMY_403_FAIL_BODY)
    
    # 1. HTTP 상태 코드 검증
    assert result.http_status == status.HTTP_403_FORBIDDEN
    assert result.system_flow_control.error_code == "LGA_MISSING"
    
    # 2. 법적 고지 위젯 강제 발동 검증 (가장 중요)
    assert "legal_gate" in result.system_flow_control.required_widgets
    
    # 3. Loss Counter 데이터 구조 유효성 검증
    loss_details = result.system_flow_control.details["loss_counter"]
    assert isinstance(loss_details, dict)
    assert "rate" in loss_details # rate 필드가 계약서대로 존재하는지 확인

def test_failure_400_input_invalid():
    """테스트 3: 입력 데이터가 불완전할 때 (400 Bad Request) - 손실 인식 극대화."""
    result = process_transaction(DUMMY_400_FAIL_BODY)

    # 1. HTTP 상태 코드 검증
    assert result.http_status == status.HTTP_400_BAD_REQUEST
    assert result.system_flow_control.error_code == "INPUT_INVALID"
    
    # 2. 손실 카운터 위젯 강제 발동 검증 (손실 회피 자극)
    assert "loss_counter" in result.system_flow_control.required_widgets