from abc import ABC, abstractmethod
from typing import Optional
import random
from src.payments.models import PaymentDetails, TransactionResult

# PG사와의 인터페이스를 추상화하여 비즈니스 로직이 외부 API 호출에 의존하지 않게 합니다 (Dependency Inversion Principle).
class AbstractPaymentGateway(ABC):
    @abstractmethod
    def authorize_payment(self, details: PaymentDetails) -> TransactionResult:
        """결제 승인을 시도합니다. 실제 PG사 API를 호출하는 역할을 모킹합니다."""
        pass

# ========================================================
# [Mock Implementation] - 테스트 용으로 구현된 클래스
# 실제 운영 환경에서는 PayPal/Stripe SDK 등을 사용하게 됩니다.
# ========================================================
class MockPaymentGateway(AbstractPaymentGateway):
    """
    테스트 목적으로 PG사 API 호출을 모킹하는 클라이언트입니다.
    실제 네트워크 지연, 오류 코드 발생 등을 시뮬레이션할 수 있습니다.
    """

    def authorize_payment(self, details: PaymentDetails) -> TransactionResult:
        print(f"\n[Gateway Mock]: {details.user_id}의 {details.amount:.0f}{details.currency} 결제를 승인 요청 중...")
        
        # 1. 비즈니스 로직 검증 (Pre-flight Checks)
        if details.amount <= 0:
            return TransactionResult("FAILURE", message="결제 금액은 0보다 커야 합니다.")

        # 2. 의도적인 실패 시나리오 모킹 (Failure Injection)
        if "fail_card" in str(details): # 테스트 용도로 전송된 특별 키워드 감지
             return TransactionResult("FAILURE", message="카드 정보가 유효하지 않거나 만료되었습니다.")

        # 3. 성공/실패 확률적 시뮬레이션 (Robustness Test)
        if random.random() < 0.1: # 10% 확률로 네트워크 오류 발생 가정
            print("[Gateway Mock]: WARNING - 통신 시간 초과(Timeout)가 발생했습니다.")
            return TransactionResult("FAILURE", message="PG사 서버 연결 시간이 초과되었습니다. 나중에 다시 시도해 주세요.")

        # 성공 케이스
        transaction_id = f"txn_{random.randint(100000, 999999)}"
        print(f"[Gateway Mock]: ✅ 결제 승인 성공! Transaction ID: {transaction_id}")
        return TransactionResult("SUCCESS", transaction_id=transaction_id, message="결제가 정상적으로 처리되었습니다.", success=True)