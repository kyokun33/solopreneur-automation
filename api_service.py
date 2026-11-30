from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from typing import Optional, Dict

# 🛠️ Data Model Definition (Pydantic Schema)
class LossDataInput(BaseModel):
    """사용자로부터 수집되는 리스크 데이터를 정의합니다."""
    client_hours: float = Field(..., description="고객이 위험에 노출된 총 시간. 필수값.")
    risk_area_A_score: float = Field(..., ge=0, le=100, description="리스크 영역 A의 점수 (0-100).")
    data_compliance_check: bool = Field(..., description="법적 컴플라이언스 체크 여부. 필수값.")

class LossReportOutput(BaseModel):
    """API가 반환하는 손실 보고서 구조."""
    is_critical: bool
    total_estimated_loss: float
    risk_breakdown: Dict[str, float]
    disclaimer_required: bool = True # 항상 Disclaimer 필요성을 상기시킴

# FastAPI Application Setup (Mock Backend)
app = FastAPI(title="Loss Scorecard API")

@app.post("/api/v1/calculate-loss", response_model=LossReportOutput)
async def calculate_loss(data: LossDataInput):
    """
    사용자 입력 데이터 기반으로 손실 점수를 계산하고 보고서를 생성합니다.
    여기서 핵심적인 서버 레벨의 유효성 검증이 이루어집니다.
    """
    try:
        # 1. 내부 비즈니스 로직 및 무결성 체크 (Server-Side Validation)
        if data.client_hours < 0 or data.risk_area_A_score > 100:
            raise ValueError("입력 데이터 범위 초과 또는 음수 값 감지.")

        # 2. Critical Loss Transition Logic 구현
        # 예시 로직: 시간이 길고, 리스크 점수가 높으며, 컴플라이언스 체크가 안 된 경우 (Triple Failure)
        is_critical = data.client_hours > 10 and data.risk_area_A_score > 70 and not data.data_compliance_check

        # 손실 계산 로직 (Mock Calculation)
        base_loss_rate = 55  # $55/hour 고정값 [근거: Self-RAG]
        total_estimated_loss = round((data.client_hours * base_loss_rate) + data.risk_area_A_score, 2)

        if is_critical:
            report = LossReportOutput(
                is_critical=True,
                total_estimated_loss=total_estimated_loss * 1.5, # Critical 시 페널티 적용
                risk_breakdown={"Time": data.client_hours * base_loss_rate, "RiskA": data.risk_area_A_score},
                disclaimer_required=True
            )
        else:
            report = LossReportOutput(
                is_critical=False,
                total_estimated_loss=total_estimated_loss,
                risk_breakdown={"Time": data.client_hours * base_loss_rate, "RiskA": data.risk_area_A_score},
                disclaimer_required=True
            )

        return report

    except ValueError as e:
        # 서버 레벨에서 데이터 무결성 실패 시 400 Bad Request 반환 (Structured Error Handling)
        raise HTTPException(status_code=400, detail=f"Data Validation Failure: {e}")
    except Exception as e:
        # 예측 못한 시스템 에러 처리
        print(f"CRITICAL SERVER ERROR: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error. Please try again.")