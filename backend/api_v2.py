from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import time
import random

# --- Pydantic Models for API Response Definition ---
class LossData(BaseModel):
    """Funnel Gateway가 필요한 핵심 손실 점수 데이터."""
    current_loss_score: float = 0.0  # 현재 누적 예상 손실 금액 ($)
    potential_future_loss_rate: float = 55.0 # 시간당 손실률 (Fixed rate based on goal)
    estimated_time_to_loss(hours: int) -> float: pass # 추정 시간 기반의 총 손실액 계산 로직

class FunnelStatus(BaseModel):
    """Funnel Gateway의 상태 및 기회 제한 정보."""
    is_free_trial_available: bool = True # 무료 진단 기회 여부 (A/B 테스트 변수)
    remaining_days: int = 7 # 남은 기간 일수 (Urgency Trigger)
    gateway_active: bool = True

class FunnelResponse(BaseModel):
    """모든 Funnel 관련 데이터를 통합하는 응답 모델."""
    loss_data: LossData
    funnel_status: FunnelStatus


app = FastAPI()

@app.get("/")
def root():
    return {"message": "Welcome to the Anti-Loss Funnel API Mock Endpoint v2.0"}

# 🎯 핵심 엔드포인트 1: 손실 점수 및 Funnel 상태 조회 (GET)
@app.get("/api/v2/funnel_data", response_model=FunnelResponse)
def get_funnel_data():
    """
    클라이언트가 Funnel Gateway의 핵심 데이터를 요청하는 엔드포인트.
    실제로는 DB나 복잡한 비즈니스 로직을 거치지만, 현재는 Mocking 합니다.
    """
    # Mock Data Generation based on the current cycle's constraints
    mock_loss = random.uniform(500.0, 1200.0) # 무작위 손실 점수 생성 (테스트용)
    
    response = FunnelResponse(
        loss_data=LossData(
            current_loss_score=round(mock_loss, 2),
            potential_future_loss_rate=55.0,
            estimated_time_to_loss=lambda hours: round(hours * 55.0, 2) # 시간당 손실률 적용
        ),
        funnel_status=FunnelStatus(
            is_free_trial_available=True,  # 기본적으로 무료 기회를 열어둠 (A/B 테스트 필요)
            remaining_days=random.randint(1, 30), # 변동되는 남은 기간 설정
            gateway_active=True
        )
    )
    return response

# 🎯 핵심 엔드포인트 2: 리드 확보 시도 (POST)
@app.post("/api/v2/attempt_lead_conversion")
def attempt_conversion(data: dict):
    """사용자가 CTA를 클릭하여 진단 보고서 요청을 시도하는 API."""
    print(f"Received conversion attempt data: {data}")
    if not data.get('user_id'):
        raise HTTPException(status_code=400, detail="User ID is required for tracking.")
    
    # 성공적으로 리드가 잡혔다고 가정하고 Mock 응답 반환
    return {"success": True, "message": f"User {data['user_id']} successfully transitioned to the next funnel step. Tracking successful."}

if __name__ == "__main__":
    import uvicorn
    # 개발 환경에서 실행될 때의 기본 포트를 지정합니다.
    uvicorn.run(app, host="127.0.0.1", port=8000)