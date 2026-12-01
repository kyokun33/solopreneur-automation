# --------------------------------------------------------------------
# E2E 통합 테스트 스위트: Anti-Loss Funnel 및 법적 고지 게이트 강제 검증 (v2.0)
# 목표: 모든 트랜잭션 분기점(Success/Failure)에서 데이터 무결성과 법적 Disclaimer Gate 진입을 보장합니다.
# --------------------------------------------------------------------

import pytest
from unittest.mock import MagicMock, patch
# 가상의 모듈 임포트 (실제 프로젝트 구조에 맞춰 조정 필요)
from core_logic.funnel_manager import FunnelManager
from utils.api_client import APIClient # Mocking 대상 1: 외부 데이터 API

# --- Fixture Setup ---
@pytest.fixture(scope="module")
def mock_api():
    """외부 데이터 API 호출을 모킹합니다."""
    mock = MagicMock()
    return mock

@pytest.fixture(scope="module")
def mock_pg():
    """결제 게이트웨이(PG) 연동 로직을 모킹합니다."""
    mock = MagicMock()
    # PG는 항상 '법적 고지'를 거치도록 강제한다고 가정
    mock.process_payment.return_value = {"status": "SUCCESS", "disclaimer_passed": True}
    return mock

@pytest.fixture(scope="module")
def funnel_manager(mock_api, mock_pg):
    """핵심 Funnel Manager 인스턴스를 초기화합니다."""
    # 테스트 시뮬레이션을 위해 가상의 Context를 주입합니다.
    return FunnelManager(api_client=mock_api, pg_service=mock_pg)

# =====================================================================
# 🟢 Test Case 1: Happy Path (성공 경로 및 데이터 무결성 검증)
# =====================================================================
@pytest.mark.parametrize("scenario, expected_status", [
    # 성공 시나리오: 모든 API와 PG 단계를 거쳐 최종 결제 완료까지의 데이터 흐름 확인
    ("success", 200), 
])
def test_happy_path(funnel_manager, mock_api, mock_pg, scenario, expected_status):
    """
    [Test] Funnel이 정상적으로 작동하는 경우를 테스트합니다.
    데이터가 각 단계에서 변질되지 않고 최종 결제 로직으로 전달되는지 확인합니다.
    """
    print(f"\n--- Running Happy Path Test: {scenario} ---")
    # 1. 가상의 초기 데이터셋 설정 (클린 상태)
    initial_data = {"user_id": "test_user", "risk_score": 0.0, "payload": {"details": "Initial Payload"}}

    # 2. Funnel 실행 및 결과 검증
    result = funnel_manager.run_funnel(initial_data)

    assert result['status'] == expected_status, f"Happy Path 실패: 예상 상태는 {expected_status}, 실제는 {result['status']}입니다."
    # 데이터 무결성 체크 (가장 중요한 Assert!)
    assert "final_payload" in result['output'], "데이터 유실 경고: 최종 결과물에 핵심 페이로드가 없습니다."
    assert result['output']['disclaimer_passed'] == True, "법적 고지 게이트 통과 실패: Funnel 종료 시 법적 동의가 필수입니다."

# =====================================================================
# 🔴 Test Case 2: Failure Handling (예외 처리 및 강제 리다이렉트 검증)
# =====================================================================
@pytest.mark.parametrize("scenario, status_code, failure_type", [
    # 1. Client Error Simulation (4xx): 사용자 입력 오류나 권한 문제로 인한 실패 시 법적 고지 게이트 강제 진입 확인
    ("client_error", 401, "AUTH"), # 인증 토큰 만료/권한 부족
    ("data_validation_fail", 422, "VALIDATION"), # API가 요구하는 필드 누락 또는 형식 오류
])
def test_failure_handling(funnel_manager, mock_api, mock_pg, scenario, status_code, failure_type):
    """
    [Test] Funnel의 모든 단계에서 시스템 에러 발생 시 (4xx/5xx), 
    핵심 데이터 무결성을 유지하며 법적 고지 게이트로 강제 리다이렉트되는지 검증합니다.
    """
    print(f"\n--- Running Failure Test: {scenario} (Status: {status_code}, Type: {failure_type}) ---")

    # Mocking API 실패 로직 설정
    mock_api.get_risk_data.side_effect = Exception(f"HTTP {status_code}: {failure_type} Error occurred.")
    
    initial_data = {"user_id": "test_user", "risk_score": 0.0, "payload": {"details": "Pre-Error Payload"}}

    try:
        # Funnel 실행 (여기서 예외 발생 예상)
        result = funnel_manager.run_funnel(initial_data)
        
        # 실패 시나리오임에도 불구하고 결과가 반환되면 안 됨
        pytest.fail("예상치 못한 성공: 에러 상황인데 정상적인 Funnel 종료가 일어났습니다.")

    except Exception as e:
        # 예외를 잡았을 때, 최종적으로 '법적 고지'로 리다이렉트되는지를 확인해야 함
        error_message = str(e)
        assert f"HTTP {status_code}: {failure_type} Error" in error_message, "예외 메시지 불일치: 예상된 에러 코드가 포착되지 않았습니다."

        # 🚨 가장 중요: 예외가 발생했더라도, 사용자에게 제공되는 최종 오류 페이로드는 법적 고지 전용 형식이어야 함
        final_payload = funnel_manager.get_error_handling_payload(initial_data, status_code)
        assert final_payload['type'] == 'DISCLAIMER_REQUIRED', "법적 게이트 실패: 오류가 발생해도 사용자에게 법적 고지 경고를 제공하지 않습니다."
        assert final_payload['message'] == f"시스템 트랜잭션 실패 ({status_code}). 추가 피해 방지를 위해 면책 고지 절차를 거쳐야 합니다.", "오류 메시지 부실: 위기감을 조성하는 표준화된 법적 경고 문구가 아닙니다."

# =====================================================================
# 🔵 Test Case 3: System Failure (5xx 시뮬레이션)
# =====================================================================
def test_system_failure_handling(funnel_manager, mock_api):
    """
    [Test] 서버 내부 시스템 에러(5xx)가 발생했을 때의 처리 흐름을 검증합니다.
    이 경우 클라이언트 오류보다 더 높은 수준의 위기감과 법적 고지 필요성이 요구됩니다.
    """
    print("\n--- Running System Failure Test: 503 Service Unavailable ---")
    mock_api.get_risk_data.side_effect = ConnectionError("HTTP 503: Backend service unavailable.")

    initial_data = {"user_id": "test_user", "risk_score": 0.0, "payload": {"details": "Pre-System Error Payload"}}

    try:
        funnel_manager.run_funnel(initial_data)
        pytest.fail("예상치 못한 성공: 시스템 에러 상황인데 정상적인 Funnel 종료가 일어났습니다.")
    except Exception as e:
        error_message = str(e)
        assert "HTTP 503" in error_message, "시스템 에러 포착 실패."

        # 법적 고지 페이로드 검증 (System Failure는 가장 심각하므로 경고 레벨 상향 조정 확인)
        final_payload = funnel_manager.get_error_handling_payload(initial_data, 503)
        assert final_payload['type'] == 'CRITICAL_DISCLAIMER', "최대 리스크 실패: 가장 심각한 시스템 오류에도 법적 고지 레벨이 낮습니다."
        print("✅ System Failure Test Passed. Legal Disclaimer Gate가 올바르게 작동합니다.")

# =====================================================================
# Mocking 및 Helper Functions (실제 코드에서는 별도 모듈로 분리)
# =====================================================================
# 참고: 실제 코딩 환경에서는 FunnelManager와 APIClient 등은 외부 파일에서 가져옵니다.
# 여기서는 테스트가 동작하도록 최소한의 스켈레톤을 정의합니다.

class FunnelManager:
    """핵심 비즈니스 로직 흐름 관리자 (테스트용 시뮬레이션)"""
    def __init__(self, api_client, pg_service):
        self.api_client = api_client
        self.pg_service = pg_service

    def run_funnel(self, data: dict) -> dict:
        try:
            # 1. Risk Data Fetching (API 호출 지점 - 실패가 여기서 발생 예상)
            risk_data = self.api_client.get_risk_data(data['user_id'])
            
            # 2. Core Logic Execution (성공 로직)
            processed_data = {"score": risk_data['score'], "payload": data['payload']}

            # 3. Payment Gateway (PG) 연동 및 법적 고지 처리
            payment_result = self.pg_service.process_payment(processed_data)
            if not payment_result.get("disclaimer_passed"):
                raise PermissionError("법적 동의 필수: Disclaimer Gate 통과 실패.")

            return {"status": 200, "output": {"final_payload": processed_data, "disclaimer_passed": True}}

        except Exception as e:
            # 예외 발생 시, 법적 고지 페이로드 생성 함수 호출 (핵심)
            return {"status": 599, "error": str(e), "output": self.get_error_handling_payload(data, 500)}

    def get_error_handling_payload(self, data: dict, status_code: int) -> dict:
        """
        시스템 오류 발생 시, 모든 분기점에서 공통으로 사용되는 법적 고지 페이로드를 생성합니다.
        """
        if 400 <= status_code < 500:
            level = "Warning"
            message = f"클라이언트 오류 ({status_code}). 데이터 검증 또는 접근 권한을 확인해야 합니다."
        elif 500 <= status_code < 600:
            level = "CRITICAL"
            message = "서버 내부 시스템 에러. 서비스 장애가 의심됩니다. 즉시 법률 고지 절차를 거쳐야 합니다."
        else:
            level = "ALERT"
            message = "알 수 없는 트랜잭션 오류 발생."

        return {
            "type": f"DISCLAIMER_REQUIRED_{level}",
            "status_code": status_code,
            "user_data_integrity_check": data['payload'], # 무결성 증명: 실패 전 데이터 상태 전달
            "message": message,
            "action_required": "Disclaimer Gate 강제 리다이렉트",
        }

# END OF TEST FILE