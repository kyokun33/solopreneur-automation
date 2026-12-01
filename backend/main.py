from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Optional
import uvicorn

app = FastAPI(title="Legal Gate API")

# Body Schema 정의: 결제 시도에 필요한 최소 정보 (UUID 포함)
class PaymentRequest(BaseModel):
    user_id: str
    amount: float
    legal_consent_uuid: Optional[str] # 핵심 체크 포인트: UUID 유무

@app.post("/api/v1/process_payment")
async def process_payment(request: PaymentRequest):
    """
    결제 처리 엔드포인트. 법적 동의 UUID 유무를 검사하여 트랜잭션을 게이트합니다.
    """
    # 🚨 [핵심 비즈니스 로직] - Legal Gate Check
    if not request.legal_consent_uuid:
        print("--- [SECURITY ALERT] Legal Consent UUID Missing ---")
        raise HTTPException(status_code=403, detail="Legal consent required (UUID missing). Transaction blocked.")

    # 💡 법적 동의가 확보되었을 때 정상 처리 로직 (Mock)
    if request.amount > 0:
        return {
            "success": True,
            "message": "Payment processed successfully.",
            "transaction_id": f"UUID-{request.legal_consent_uuid[:8]}",
            "status_code": 200
        }
    else:
         # 에러 시나리오 추가 가능 (예: 금액 오류)
        raise HTTPException(status_code=400, detail="Invalid payment amount.")

if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)