# payment_service.py
import uuid
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Dict, Any
import time

router = APIRouter()

# --- 데이터 모델 정의 ---
class PaymentRequest(BaseModel):
    user_data: Dict[str, str]
    amount: float
    payment_method: str

class TransactionResult(BaseModel):
    transaction_id: str
    status: str # SUCCESS | FAILURE | TIMEOUT
    message: str
    legal_disclaimer: bool = False # 법적 고지 여부 플래그

# --- 핵심 로직: 결제 처리 시뮬레이션 함수 ---

def generate_transaction_id() -> str:
    """트랜잭션 고유 ID를 생성합니다. 모든 트랜잭션의 책임 추적을 위해 필수입니다."""
    return f"TX-{uuid.uuid4().hex[:12].upper()}"

def process_payment(request: PaymentRequest) -> TransactionResult:
    """
    사용자의 데이터 수집부터 결제 완료까지의 E2E 흐름을 시뮬레이션합니다.
    모든 실패 경로에서 법적 책임 고지를 강제합니다.
    """
    transaction_id = generate_transaction_id()
    print(f"[{transaction_id}] Processing payment for {request.amount} using {request.payment_method}.")

    try:
        # 1. 데이터 유효성 검사 (Data Validation)
        if not request.user_data or "email" not in request.user_data:
            raise ValueError("필수 사용자 정보(이메일)가 누락되었습니다.")

        # 2. 외부 API 호출 시뮬레이션 (API Call Simulation)
        # 실제 환경에서는 이 부분에 Stripe/PG사 SDK 연동 코드가 들어갑니다.
        time.sleep(0.1) # Simulate network delay
        print(f"[{transaction_id}] Data validated successfully.")

    except ValueError as e:
        # 2-A. 데이터 유효성 실패 시나리오 (Failure Path 1: Client Side Error)
        return TransactionResult(
            transaction_id=transaction_id,
            status="FAILURE",
            message=f"데이터 입력 오류: {e}",
            legal_disclaimer=True # 법적 고지 강제
        )
    except Exception as e:
        # 2-B. 기타 내부 처리 실패 (Failure Path 2: Internal System Error)
        return TransactionResult(
            transaction_id=transaction_id,
            status="FAILURE",
            message=f"시스템 내부 오류 발생: {str(e)}",
            legal_disclaimer=True # 법적 고지 강제
        )

    # 3. 실제 결제 게이트웨이 호출 시뮬레이션 (Payment Gateway Call)
    try:
        # 여기서는 '성공'을 가정합니다. 실제 로직에서는 외부 API 호출 결과에 따라 분기됩니다.
        if request.payment_method == "INVALID_GATEWAY":
            raise TimeoutError("결제 게이트웨이 통신 시간 초과 (Timeout)") # Failure Path 3: Timeout

        time.sleep(0.5) # Simulate actual payment processing time

    except TimeoutError as e:
        # 3-A. 외부 API Timeout 시나리오
        return TransactionResult(
            transaction_id=transaction_id,
            status="TIMEOUT",
            message=f"결제 게이트웨이 통신 시간 초과. 재시도 필요합니다. ({e})",
            legal_disclaimer=True # 법적 고지 강제
        )

    except Exception as e:
        # 3-B. 결제 거절/실패 시나리오 (Failure Path 4: Payment Reject)
        return TransactionResult(
            transaction_id=transaction_id,
            status="FAILURE",
            message=f"결제가 실패했습니다. 카드사 또는 계좌 문제일 수 있습니다. ({e})",
            legal_disclaimer=True # 법적 고지 강제
        )

    # 4. 성공 로직 (Success Path)
    return TransactionResult(
        transaction_id=transaction_id,
        status="SUCCESS",
        message="결제가 완료되었습니다. 리포트를 다운로드할 수 있습니다.",
        legal_disclaimer=False # 성공 시 법적 고지 불필요
    )

@router.post("/process-payment", response_model=TransactionResult)
async def process_payment_endpoint(request: PaymentRequest):
    """FastAPI 엔드포인트로 노출되는 결제 처리 함수."""
    return process_payment(request)