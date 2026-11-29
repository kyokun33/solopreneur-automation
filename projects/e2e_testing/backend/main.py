from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field, validator
import logging

# ------------------ [Validation Models] ---------------------- #
class ConversionAttempt(BaseModel):
    """API 요청 바디 스키마: 사용자의 전환 시도 데이터를 받습니다."""
    user_id: str = Field(..., description="고유 사용자 식별자 (UUID 권장)")
    step: str = Field(..., description="사용자가 현재 도달한 Funnel 단계 (e.g., Disclaimer, Pricing, Purchase)")
    is_disclaimer_accepted: bool = Field(..., description="법적 동의 여부")
    attempted_value: float = Field(..., gt=0, description="시도된 구매 금액 또는 리스크 가치 ($) ")
    source_campaign: str = Field(..., description="유입 경로 캠페인 ID")

    @validator('step')
    def validate_funnel_step(cls, v):
        """Funnel 단계 유효성 검사: 정의된 단계만 허용합니다."""
        allowed_steps = ["Disclaimer", "Pricing", "Purchase"]
        if v not in allowed_steps:
            raise ValueError(f"Invalid Funnel Step. Must be one of {', '.join(allowed_steps)}")
        return v

# ------------------ [API Endpoints] ---------------------- #
app = FastAPI(title="GoGoFlex E2E Conversion API", version="v1")

@app.post("/api/v1/conversion_attempt")
async def process_conversion_attempt(data: ConversionAttempt):
    """
    전환 시도 데이터를 받아 유효성 검증 및 비즈니스 로직을 수행하는 엔드포인트입니다.
    실제로는 여기에 결제 게이트웨이(PG) 연동 및 LTV 계산 로직이 들어갑니다.
    """
    logging.info(f"Attempt received from user {data.user_id} at step: {data.step}")

    # 1. 필수 유효성 검사 (Validation Check - API 레벨에서 이미 Pydantic 처리)
    if not data.is_disclaimer_accepted and data.step == "Purchase":
        raise HTTPException(status_code=403, detail="Access Denied: Must accept Disclaimer before purchase.")

    # 2. 비즈니스 로직 시뮬레이션 (Success/Failure Flow)
    if data.attempted_value < 10:
        return {"success": False, "message": "Value too low to process conversion.", "code": "VAL_LOW"}
    
    # 성공적인 흐름 시뮬레이션
    try:
        # TODO: 실제 PG API 호출 로직 구현 필요 (예: Stripe/PayPal)
        # response = pg_api.process(data.attempted_value, data.user_id)
        
        if data.step == "Purchase" and data.attempted_value >= 100: # 예시 임계값 로직
            return {"success": True, "message": f"Conversion successful for ${data.attempted_value:.2f}. Processing LTV update.", "transaction_id": "TXN-" + str(hash(data.user_id))}
        else:
             # Level 1 또는 Level 2 단계 완료로 간주
            return {"success": True, "message": f"Conversion milestone achieved at {data.step}. Awaiting final payment.", "status_code": "MILESTONE_COMPLETE"}

    except Exception as e:
        logging.error(f"Processing failed for user {data.user_id}: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error during processing.")

# ------------------ [Root Check] ---------------------- #
@app.get("/")
def root():
    return {"status": "Backend API running successfully."}