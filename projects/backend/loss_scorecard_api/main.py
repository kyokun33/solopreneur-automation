from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
import json
from typing import Dict, Any

app = FastAPI(title="Loss Scorecard API", description="Anti-Loss Funnel의 핵심 점수 산출 엔진입니다.")

# --- 1. 스키마 정의 (Pydantic Model) ---
class UserInputData(BaseModel):
    """사용자 입력 데이터 모델: 연령, 직업 등 Loss 계산에 필요한 기초 정보를 포함합니다."""
    age: int = Field(..., description="사용자의 나이.")
    industry: str = Field(..., description="사용자가 속한 산업군.")
    time_spent_hours: float = Field(..., ge=0.1, description="리스크 노출 시간 (시간 단위).")

class LossScoreRequest(BaseModel):
    """API 요청 본문 전체 스키마."""
    user_input: UserInputData
    disclaimer_passed: bool = Field(..., description="법적 고지 필수 동의 여부. 이 값이 False면 모든 계산을 중단해야 합니다.")

class LossScoreResponse(BaseModel):
    """API 응답 본문 스키마."""
    status: str
    loss_score: float
    message: str
    details: Dict[str, Any] = {}


# --- 2. 비즈니스 로직 (Core Calculation) ---
def calculate_mock_loss(user_data: UserInputData, disclaimer_passed: bool) -> tuple[float, dict]:
    """
    가상의 Loss Score를 계산하는 핵심 함수.
    실제 구현 시에는 복잡한 리스크 모델이 들어갑니다.
    """
    if not disclaimer_passed:
        # 법적 동의(Disclaimer Gate) 실패는 가장 치명적인 조건입니다.
        raise ValueError("Legal Disclaimer must be accepted to proceed with risk assessment.")

    # 🚨 모의 로직 구현 (Loss = Time * Rate + RiskFactor)
    BASE_LOSS_RATE = 55  # $55/hour [근거: Self-RAG]
    risk_factor = 0.0
    if user_data.industry == "Tech" and user_data.time_spent_hours > 10:
        risk_factor = 200 # 기술 산업군의 높은 리스크 가중치
    elif user_data.age < 25 or user_data.age > 55:
        risk_factor = 50 # 연령대별 추가 리스크

    total_loss = (user_data.time_spent_hours * BASE_LOSS_RATE) + risk_factor
    
    details = {
        "base_rate": BASE_LOSS_RATE,
        "risk_factor": round(risk_factor, 2),
        "input_summary": user_data.dict()
    }
    return total_loss, details


# --- 3. API 엔드포인트 정의 ---
@app.post("/calculate-loss", response_model=LossScoreResponse)
async def calculate_loss_score(request: LossScoreRequest):
    """
    사용자 입력과 법적 동의 여부를 기반으로 최종 손실 점수를 산출합니다.
    """
    try:
        # 1. 필수 검증 (Disclaimer Gate Check)
        if not request.disclaimer_passed:
            # 게이트가 통과되지 않았을 경우, 비즈니스 로직 에러 발생 처리
            raise HTTPException(status_code=403, detail="Legal Disclaimer must be accepted to proceed with risk assessment.")

        # 2. 핵심 계산 실행
        total_loss, details = calculate_mock_loss(request.user_input, request.disclaimer_passed)
        
        # 3. 성공 응답 반환
        return LossScoreResponse(
            status="Success",
            loss_score=round(total_loss, 2),
            message=f"산출된 예상 손실 점수: ${round(total_loss, 2)}입니다.",
            details=details
        )

    except ValueError as e:
        # 비즈니스 로직 내부 오류 처리 (예: calculate_mock_loss에서 발생한 에러)
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        # 기타 예측 불가 오류 처리
        print(f"Critical API Error: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error. 시스템 점검이 필요합니다.")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
#