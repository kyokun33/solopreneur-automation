from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import time

# --- Global State Simulation ---
# 실제로는 DB나 캐시 레이어(Redis)에서 관리되어야 합니다. [근거: Self-RAG]
GLOBAL_RISK_STATE = {
    "risk_score": 0,
    "current_stage": "initial", # initial, data_input, loss_peak, conversion
    "last_updated": time.time()
}

app = FastAPI(title="High-Risk Funnel API")

# 사용자 액션 입력 모델 정의 (Action Payload)
class UserAction(BaseModel):
    action_type: str # 예: 'initial_load', 'data_input_success', 'page_scroll_deep'
    payload: dict = {} # 추가 데이터 (예: 입력된 데이터 길이, 스크롤 깊이 비율 등)

# 리스크 게이지 상태를 업데이트하는 핵심 엔드포인트
@app.post("/api/risk-update")
async def update_risk_score(action: UserAction):
    """
    사용자의 가상 행동에 따라 리스크 점수를 계산하고, 다음 Funnel 스테이트를 결정합니다.
    이 함수가 '상태 전환'의 핵심 로직입니다. [근거: CEO 지시]
    """
    global GLOBAL_RISK_STATE

    # 1. 액션 타입에 따른 가중치 부여 및 점수 계산 로직 (Business Logic)
    base_score = GLOBAL_RISK_STATE["risk_score"]
    new_risk_increase = 0
    next_stage = "initial"

    if action.action_type == "initial_load":
        # 초기 진입: 낮은 리스크로 시작하여 점진적으로 불안감을 조성해야 함.
        new_risk_increase = 5
        next_stage = "data_input"
    elif action.action_type == "data_input_success":
        # 데이터 입력 성공 시: 가장 큰 폭의 위협을 노출하는 구간으로 전환 유도.
        if action.payload.get("data_length", 0) > 10:
            new_risk_increase = 30 # 높은 점수 부여
            next_stage = "loss_peak"
        else:
            new_risk_increase = 5
    elif action.action_type == "scroll_deep":
        # 스크롤 깊이 증명: '내가 무언가를 알고 있다'는 착각을 주고, 다음 리스크를 보여줌.
        if action.payload.get("depth_ratio", 0) > 0.7:
            new_risk_increase = 15
            next_stage = "loss_peak"

    # 점수 계산 및 클램핑 (최대/최소 제한)
    GLOBAL_RISK_STATE["risk_score"] = min(100, base_score + new_risk_increase)
    GLOBAL_RISK_STATE["current_stage"] = next_stage

    # 2. 결과를 클라이언트에게 반환 (State Transfer)
    return {
        "success": True,
        "new_score": GLOBAL_RISK_STATE["risk_score"],
        "status_message": f"Risk updated to {GLOBAL_RISK_STATE['risk_score']}. Proceeding to stage: {next_stage}",
        "current_state": GLOBAL_RISK_STATE["current_stage"]
    }

# 테스트 엔드포인트 (선택 사항)
@app.get("/status")
def get_status():
    return GLOBAL_RISK_STATE