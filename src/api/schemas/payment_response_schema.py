import json
from typing import Dict, Any

# ================================================================
# 💳 고고플랙스 표준 결제 API 응답 스키마 (기술 계약서)
# [근거: CEO 지시사항]
# 모든 API 호출은 이 구조를 따르며, 실패 케이스는 반드시 '법적 리스크' 관점을 포함해야 합니다.
# ================================================================

SCHEMA_DESCRIPTION = "표준화된 결제 게이트웨이 응답 포맷입니다. 성공과 실패 시나리오 모두 정의합니다."

def create_success_payload(transaction_id: str, final_amount: float) -> Dict[str, Any]:
    """성공적인 트랜잭션 발생 시의 표준 페이로드."""
    return {
        "status": "SUCCESS",
        "code": "TXN_OK",  # 성공 상태 코드
        "message": "결제가 성공적으로 완료되었습니다. 리스크 점수를 업데이트하고 다음 단계로 진행해주세요.",
        "data": {
            "transactionId": transaction_id,
            "amountPaid": final_amount,
            "timestamp": "2026-12-XXTXX:XX:XXZ" # 실제 시간으로 대체 필요
        }
    }

def create_error_payload(
    error_code: str, 
    user_message: str, 
    legal_risk_message: str, 
    is_retryable: bool, 
    details: Dict[str, Any] = None
) -> Dict[str, Any]:
    """실패적인 트랜잭션 발생 시의 표준 페이로드. (필수 구조)"""
    return {
        "status": "ERROR",
        "code": error_code,  # 예: CARD_DECLINED, GATEWAY_TIMEOUT, LEGAL_ISSUE
        "message": user_message, # 사용자에게 보여줄 간결한 메시지
        "legalRiskMessage": legal_risk_message, # **필수**: 법적 리스크 고지 (클라이언트의 전면 노출 영역)
        "isRetryable": is_retryable, # 재시도 가능 여부: True/False
        "details": details if details else {} 
    }

# --- 예시 오류 페이로드 정의 (Error Code별 법적 메시지 확정) ---

# 1. 카드 승인 실패 시나리오
PAYMENT_ERROR_CARD_DECLINED = create_error_payload(
    error_code="CARD_DECLINED",
    user_message="결제 수단 문제로 결제가 실패했습니다. 다른 카드를 사용하거나 비밀번호를 확인해주세요.",
    legal_risk_message="🚨 경고: 실제 법적 책임액은 거래 금액을 초과할 수 있습니다. 부정 사용 시, 최고 5천만 원까지의 민사 소송에 노출될 리스크가 존재합니다. [근거: 지난 의사결정 로그]",
    is_retryable=True, # 다른 카드로 재시도 가능하므로 True
    details={"reason": "Insufficient Funds"}
)

# 2. 게이트웨이 시간 초과 시나리오 (네트워크 문제)
PAYMENT_ERROR_GATEWAY_TIMEOUT = create_error_payload(
    error_code="GATEWAY_TIMEOUT",
    user_message="결제 시스템 연결에 문제가 발생했습니다. 잠시 후 다시 시도해주세요.",
    legal_risk_message="🚨 경고: 결제 트랜잭션의 상태 불일치로 인해, 귀하의 데이터가 유출되었을 가능성을 배제할 수 없습니다. 반드시 전문가 진단이 필요합니다.",
    is_retryable=True # 네트워크 문제라 재시도하는 것이 합리적
)

# 3. 법적/규정 위반으로 인한 거부 시나리오 (재시도 불가능)
PAYMENT_ERROR_LEGAL_VIOLATION = create_error_payload(
    error_code="LEGAL_ISSUE",
    user_message="결제 정책 및 법률 규정을 위반하여 결제가 차단되었습니다.",
    legal_risk_message="🚨 심각 경고: 해당 거래는 현행법 상 '미확인 리스크'에 해당하며, 추후 소명 자료 제출 의무가 발생할 수 있습니다. 반드시 전문가의 검토를 받으십시오. [근거: 자율 사이클 — 2026-12-03T08-53]",
    is_retryable=False # 법적 문제라 재시도해도 소용없음
)

# 모든 오류 페이로드들을 모아 API 게이트웨이가 참조할 수 있도록 합니다.
ERROR_PAYLOADS = {
    "CARD_DECLINED": PAYMENT_ERROR_CARD_DECLINED,
    "GATEWAY_TIMEOUT": PAYMENT_ERROR_GATEWAY_TIMEOUT,
    "LEGAL_ISSUE": PAYMENT_ERROR_LEGAL_VIOLATION
}

if __name__ == "__main__":
    print("--- Payment API Schema Test ---")
    # 테스트용 로직 실행 (실제로는 Mocking에 사용될 것)
    print(json.dumps(PAYMENT_ERROR_CARD_DECLINED, indent=2))
    print("\n--- End of Schema ---")