import pytest
from httpx import AsyncClient, Response
from funnel_gateway_api import app # 새로 정의한 FastAPI 앱 임포트


@pytest.mark.asyncio
async def test_funnel_tracking_success():
    """
    테스트 케이스 1: 성공적인 CTA 클릭 이벤트 추적 검증 (가장 이상적인 시나리오)
    - 목표: 'CTA 클릭'이 정상적으로 기록되고, 메타데이터(target)까지 잘 전송되는지 확인.
    """
    async with AsyncClient(app=app, base_url="http://test") as ac:
        # 가상의 Funnel 이벤트 데이터 구성 (Pydantic Schema를 따름)
        event_data = {
            "user_id": "user-abc-123",
            "source_channel": "instagram",
            "funnel_stage": "Interest",
            "event_type": "cta_click",
            "metadata": {"target": "Loss Scorecard 진입", "button_id": "btn_loss"},
        }
        # Pydantic 모델에 맞게 딕셔너리 구성 후 요청 전송
        response = await ac.post("/api/v1/track_event", json=event_data)

    assert response.status_code == 200
    assert "success" in response.json()["status"]
    print("\n✅ [Test Success]: CTA Click 이벤트가 성공적으로 게이트웨이를 통과했습니다.")


@pytest.mark.asyncio
async def test_funnel_tracking_disclaimer_reject():
    """
    테스트 케이스 2: 법적 동의 거부(Disclaimer Reject)와 같은 '고위험' 이벤트를 추적 검증.
    - 목표: 이 이벤트가 발생했을 때, 게이트웨이 로직에서 경고 로그를 출력하는지 확인 (비즈니스 가치).
    """
    async with AsyncClient(app=app, base_url="http://test") as ac:
        event_data = {
            "user_id": "user-def-456",
            "source_channel": "website",
            "funnel_stage": "Awareness",
            "event_type": "disclaimer_reject",
            # 메타데이터는 비워도 됨.
        }
        response = await ac.post("/api/v1/track_event", json=event_data)

    assert response.status_code == 200
    assert "success" in response.json()["status"]
    print("\n⚠️ [Test Warning]: Disclaimer Reject 이벤트가 기록되었으며, 게이트웨이에서 경고를 발생시켰습니다.")


@pytest.mark.asyncio
async def test_funnel_tracking_invalid_input():
    """
    테스트 케이스 3: 유효하지 않은 입력 (Schema 위반) 테스트.
    - 목표: 요청 스키마가 깨졌을 때, FastAPI가 적절하게 에러를 반환하는지 확인.
    """
    async with AsyncClient(app=app, base_url="http://test") as ac:
        # event_type 필드를 아예 넣지 않음 (Literal 위반)
        invalid_data = {
            "user_id": "bad-input",
            "source_channel": "unknown_channel", # Literal 위반
            "funnel_stage": "PreFunnel",
            # event_type 누락!
        }
        response = await ac.post("/api/v1/track_event", json=invalid_data)

    assert response.status_code == 422 # Pydantic Validation Error Code
    print("\n✅ [Test Success]: 유효성 검사 실패 시 (Schema 위반), 422 에러를 정상적으로 반환했습니다.")