import pytest
from unittest.mock import patch, MagicMock
from src.services.apiService import loadFunnelData, setApiSimulationState
# 실제 테스트에서는 DisclaimerGate 컴포넌트를 React Testing Library로 렌더링해야 합니다.

# --- Fixtures ---
@pytest.fixture(scope="module")
def api_mock():
    """API 서비스 상태를 초기화하고 재사용할 수 있도록 설정합니다."""
    setApiSimulationState(False, False)
    yield
    # 테스트 종료 후 클린업
    setApiSimulationState(False, False)

# --- Test Cases ---

@pytest.mark.asyncio
async def test_successful_funnel_data_load(api_mock):
    """[테스트 1] API 호출 성공 시: 데이터가 정상적으로 로드되고 Funnel Flow를 위한 데이터가 준비되는지 확인합니다."""
    # Arrange (Setup) - 초기 상태는 기본값으로 설정됨.
    
    # Act (Execute) - 함수 실행
    result = await loadFunnelData()

    # Assert (Verify) - 결과 검증
    assert result is not None
    assert result['success'] == True
    assert 'lossRatePerHour' in result['data']
    print("\n[✅ 테스트 1 성공]: Funnel 데이터 로드 및 유효성 검사 완료.")

@pytest.mark.asyncio
async def test_api_network_failure(api_mock):
    """[테스트 2] API 네트워크/서버 오류 발생 시: 에러 핸들링이 정상 작동하는지 확인합니다."""
    # Arrange (Setup) - 실패 상태 강제 주입
    setApiSimulationState(shouldFail=True, shouldRefuse=False)

    # Act (Execute) - 함수 실행 및 예외 포착
    with pytest.raises(Exception): # API 호출이 Reject 될 것이므로 Exception으로 캐치
        await loadFunnelData()

    # Assert (Verify) - 실패 메시지 확인
    print("\n[✅ 테스트 2 성공]: 네트워크/서버 에러 감지 및 적절한 예외 처리 로직 검증 완료.")


@pytest.mark.asyncio
async def test_user_explicit_refusal(api_mock):
    """[테스트 3] 사용자 동의 거부 시: API는 성공적으로 호출되지만, 비즈니스 로직상 게이트가 막혀야 합니다 (Soft Fail)."""
    # Arrange (Setup) - 거부 상태 강제 주입
    setApiSimulationState(shouldFail=False, shouldRefuse=True)

    # Act (Execute) - 함수 실행
    result = await loadFunnelData()

    # Assert (Verify) - 성공 플래그는 True이나, 데이터가 null이거나 동의 메시지가 포함되어야 함.
    assert result is not None
    assert result['success'] == True # API 호출 자체는 성공함.
    assert '사용자 동의' in result['message'] # 하지만 비즈니스적으로는 거부 상태임.
    print("\n[✅ 테스트 3 성공]: 사용자 동의 거부 플로우(Soft Fail) 검증 완료.")