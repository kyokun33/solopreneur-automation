from typing import Literal
from dataclasses import dataclass

# 트랜잭션 결과 상태를 명확히 정의합니다.
TransactionStatus = Literal["SUCCESS", "FAILURE", "PENDING"]

@dataclass(frozen=True)
class PaymentDetails:
    """결제에 필요한 모든 상세 정보를 담는 구조체."""
    user_id: str # 누구의 손실인가? (트래킹 목적)
    amount: float # 얼마를 지불할 것인가? (Loss Scorecard 기반 금액)
    currency: str = "KRW"

@dataclass(frozen=True)
class TransactionResult:
    """트랜잭션 처리 결과를 담는 구조체."""
    status: TransactionStatus
    transaction_id: str | None = None # PG사에서 받은 고유 ID
    message: str = ""
    success: bool = False