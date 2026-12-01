from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel
import time
import random

router = APIRouter()

# --- Schema Definitions (계약서 기반) ---
class LossCounterData(BaseModel):
    initial_value: float
    rate: float
    risk_data: list # [{"time_period": str, "loss": float}]

class LegalGateDetail(BaseModel):
    trigger_reason: str
    required_action: str

class SystemFlowControl(BaseModel):
    status: str
    required_widgets: list[str]
    error_code: str
    details: dict # legal_gate, loss_counter 등 위젯별 데이터 담기

class TransactionResponse(BaseModel):
    success: bool
    http_status: int
    message: str
    system_flow_control: SystemFlowControl
    data: dict | None = None

# --- Core API Endpoint (Contract Implementation) ---

@router.post("/api/v1/process_transaction", response_model=TransactionResponse)
async def process_transaction(request_body: dict):
    """
    사용자 트랜잭션을 처리하며, 실패 시에도 시스템 흐름 제어 데이터를 포함하여 응답한다.
    """
    user_uuid = request_body.get("user_uuid")
    action_data = request_body.get("action_data", {})

    # 1. 법적 게이트 검증 (403 Forbidden Simulation)
    if user_uuid is None or not validate_legal_consent(user_uuid):
        print("[API] --- Triggering 403 Forbidden: Legal Gate Missing ---")
        return create_failure_response(
            http_status=status.HTTP_403_FORBIDDEN,
            error_code="LGA_MISSING",
            reason="법적 동의 UUID 부재"
        )

    # 2. 입력 데이터 검증 (400 Bad Request Simulation)
    if not validate_input_data(action_data):
        print("[API] --- Triggering 400 Bad Request: Input Invalid ---")
        return create_failure_response(
            http_status=status.HTTP_400_BAD_REQUEST,
            error_code="INPUT_INVALID",
            reason="필수 입력값 검증 실패"
        )

    # 3. 실제 비즈니스 로직 처리 (Success Path Simulation)
    if "test_success" in action_data: # 특정 플래그를 통한 성공 시뮬레이션
        print("[API] --- Successful Transaction Flow ---")
        return TransactionResponse(
            success=True,
            http_status=status.HTTP_200_OK,
            message="트랜잭션이 성공적으로 처리되었습니다.",
            system_flow_control=SystemFlowControl(
                status="SUCCESS", required_widgets=[], error_code="NONE", details={}
            ),
            data={"transaction_id": f"TXN-{int(time.time())}"}
        )

    # 4. Fallback Failure (500 Internal Error Simulation - 예: PG 에러)
    print("[API] --- Triggering 500 Internal Error: PG Fail ---")
    return create_failure_response(
            http_status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            error_code="PG_FAIL",
            reason="결제 게이트웨이 통신 실패"
        )


# ==================== Helper Functions (Simulation Logic) ====================

def validate_legal_consent(user_uuid: str) -> bool:
    """사용자 UUID를 기반으로 법적 동의 여부를 시뮬레이션합니다."""
    # 실제로는 DB 조회 로직이 들어갑니다. 여기서는 'test-fail' 유저에게 실패를 강제합니다.
    return user_uuid != "test-fail"

def validate_input_data(action_data: dict) -> bool:
    """핵심 비즈니스 로직에 필요한 입력값의 최소 조건을 검증합니다."""
    # 실제로는 여러 필드 체크가 들어갑니다. 여기서는 'no_risk' 데이터를 사용하면 실패를 강제합니다.
    return action_data.get("input_type") != "no_risk"

def create_failure_response(http_status: int, error_code: str, reason: str) -> TransactionResponse:
    """실패 상태에 맞춰 시스템 플로우 제어 데이터를 구성하여 응답을 생성합니다."""
    
    # 실패 시에는 무조건 법적 고지 및 손실 카운터가 필요하다고 강제 정의함.
    required_widgets = ["legal_gate", "loss_counter"] 
    
    # Loss Counter 데이터는 현재 시간 기준으로 초기화하여 전달 (진행형 공포 유도)
    loss_data = LossCounterData(
        initial_value=random.uniform(10, 50), # 임의의 시작 손실액
        rate=55.00,                          # 계약서 상의 고정 손실률 사용
        risk_data=[{"time_period": "초기", "loss": random.uniform(50, 200)}]
    )

    details = {
        "legal_gate": LegalGateDetail(
            trigger_reason=f"{reason}로 인한 법적 동의 미확보.", 
            required_action="Disclaimer Gate를 통과하고 필수 UUID를 재발급받아야 합니다."
        ),
        "loss_counter": loss_data.model_dump()
    }

    return TransactionResponse(
        success=False,
        http_status=http_status,
        message=f"[{error_code}] 트랜잭션 실패: {reason}",
        system_flow_control=SystemFlowControl(
            status="FAILURE", 
            required_widgets=required_widgets, 
            error_code=error_code, 
            details=details
        ),
        data=None
    )

# 테스트용 더미 데이터 (예시)
DUMMY_SUCCESS_BODY = {
    "user_uuid": "test-success", # 성공을 강제하는 UUID
    "action_data": {"input_type": "premium"}
}

DUMMY_403_FAIL_BODY = {
    "user_uuid": "test-fail", # 403 실패를 강제하는 UUID
    "action_data": {}
}

DUMMY_400_FAIL_BODY = {
    "user_uuid": "valid-uuid", 
    "action_data": {"input_type": "no_risk"} # 400 실패를 강제하는 데이터
}