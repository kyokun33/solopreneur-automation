from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from typing import List

app = FastAPI(title="GogoFlux E2E Funnel API", version="v1")

# --- 🛡️ Data Models (Schema Definition) ---
class LossInput(BaseModel):
    time_elapsed_hours: float = Field(..., description="사용자가 시스템을 사용한 시간 (시간 단위)")
    initial_risk_score: float = Field(0.0, description="시작 시점의 초기 리스크 점수")

class DisclaimerConsent(BaseModel):
    user_consented: bool = Field(..., description="법적 고지 동의 여부")

class PurchaseTier(BaseModel):
    tier_name: str = Field(..., enum=["Basic", "Pro", "Enterprise"], description="선택된 가격 등급")


# --- 📈 API Endpoints (Gatekeeper Logic) ---

@app.post("/api/v1/calculate-loss")
async def calculate_loss(input_data: LossInput):
    """
    [GATE 1] 사용 시간 기반의 손실 금액 계산 및 Breakdown 제공.
    Loss Rate: $55/hour (Self-RAG 근거)
    """
    LOSS_RATE = 55.0 # $55/hour 고정값 (Self-RAG 근거)
    total_loss = input_data.time_elapsed_hours * LOSS_RATE

    # Mocking the loss breakdown for visualization purposes
    breakdown = {
        "Time Risk": round(input_data.time_elapsed_hours * 0.7, 2), # 시간 리스크 비중을 높게 설정
        "Compliance Gap": round((total_loss - input_data.time_elapsed_hours * 0.7) / 2, 2), # 나머지 적은 부분에 할당
    }

    return {
        "success": True,
        "status": "LOSS_CALCULATED",
        "total_loss": round(total_loss, 2),
        "breakdown": breakdown,
        "message": f"계산된 예상 손실액: ${round(total_loss, 2)}"
    }


@app.post("/api/v1/check-disclaimer")
async def check_disclaimer(consent_data: DisclaimerConsent):
    """
    [GATE 2] 필수 법적 고지 동의 여부를 체크하는 Gatekeeper 로직.
    이 게이트를 통과하지 못하면, 모든 구매 플로우는 중단됩니다. (지난 의사결정 로그 근거)
    """
    if not consent_data.user_consented:
        # 필수 전처리 단계 실패 시 403 Forbidden 응답 반환
        raise HTTPException(status_code=403, detail="필수 법적 고지 동의가 완료되지 않아 다음 단계로 진행할 수 없습니다.")

    return {
        "success": True,
        "status": "DISCLAIMER_PASSED",
        "message": "법적 고지(Disclaimer)를 성공적으로 확인하셨습니다. 이제 구매 플로우로 진입할 준비가 되었습니다."
    }


@app.post("/api/v1/purchase")
async def process_purchase(tier: PurchaseTier):
    """
    [GATE 3] 최종 구매 트랜잭션 시뮬레이션 (Mock Payment).
    Disclaimer Gate 통과 여부는 이미 이전 단계에서 검증되었다고 가정합니다.
    """
    # 실제 환경에서는 DB와 연동하여 유효성 검사가 필요함. 여기서는 Mocking.
    MOCK_PAYMENT_SUCCESS = True
    if not MOCK_PAYMENT_SUCCESS:
        raise HTTPException(status_code=500, detail="결제 시스템 오류가 발생했습니다. 잠시 후 다시 시도해주세요.")

    # 성공적인 구매 트랜잭션 시뮬레이션
    return {
        "success": True,
        "status": "PURCHASE_SUCCESS",
        "selected_tier": tier.tier_name,
        "final_price": f"${{"Pro" if tier.tier_name == "Pro" else 197}}", # Mocking price based on selection
        "transaction_id": "TXN-" + str(hash(f"{tier.tier_name}{time.time()}")).zfill(8),
        "message": f"✅ {tier.tier_name} 플랜 구매가 완료되었습니다! 시스템 접근 권한이 활성화됩니다."
    }

# 간단한 테스트를 위해 time 모듈을 임포트 (실제 실행 시 추가 필요)
import time