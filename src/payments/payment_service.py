from src.payments.models import PaymentDetails, TransactionResult
from src.payments.gateway_client import AbstractPaymentGateway
import logging

logging.basicConfig(level=logging.INFO)

class PaymentService:
    """
    결제 트랜잭션의 전 과정을 관리하는 핵심 서비스 계층입니다.
    여기서 비즈니스 로직과 예외 처리 흐름을 정의해야 합니다 (Single Responsibility Principle).
    """
    def __init__(self, gateway_client: AbstractPaymentGateway):
        # 외부 의존성을 주입받아 테스트 용이성을 높입니다.
        self._gateway = gateway_client

    def process_payment(self, details: PaymentDetails) -> TransactionResult:
        """
        결제 프로세스를 실행하고, 단계별 예외 처리 및 재시도 로직을 적용합니다.
        """
        logging.info("--- [PaymentService] 트랜잭션 시작 ---")

        # 1단계: 입력값 유효성 검증 (Guard Clause)
        if not details.user_id or details.amount <= 0:
            return TransactionResult("FAILURE", message="사용자 ID와 양수 금액이 필수입니다.")

        try:
            # 2단계: PG사 API 호출 (핵심 외부 의존성)
            result = self._gateway.authorize_payment(details)
            
            if result.status == "SUCCESS":
                # 성공 시, 데이터베이스에 '결제 완료' 기록 및 권한 발급 로직 실행 (Side Effect)
                self._record_successful_transaction(details, result.transaction_id!)
                return TransactionResult("SUCCESS", transaction_id=result.transaction_id, message="성공적으로 처리되었습니다.")

            elif result.status == "FAILURE":
                # 실패 시: 오류 메시지 분석 및 재시도 여부 결정 로직 (예: Timeout은 재시도 가능)
                if "시간이 초과" in result.message or "네트워크" in result.message:
                    logging.warning("잠재적 시스템 문제 감지. 사용자에게는 실패를 알리되, 내부적으로 재처리 플랜을 가동해야 함.")
                    # TODO: 이 지점에서 백그라운드 재시도 큐(Retry Queue)에 넣어야 합니다.
                return TransactionResult("FAILURE", message=f"결제 실패: {result.message}")

            else: # PENDING 상태 (예: 3D Secure 인증 대기 등)
                logging.info("트랜잭션이 보류 중입니다. 사용자에게 다음 단계를 안내해야 합니다.")
                return TransactionResult("PENDING", message="승인이 보류되었습니다. 잠시 후 다시 시도해 주세요.")

        except Exception as e:
            # 예상치 못한 내부 시스템 오류 처리 (최종 안전장치)
            logging.error(f"🚨 치명적인 예외 발생: {type(e).__name__}: {str(e)}")
            return TransactionResult("FAILURE", message="시스템 내부 오류가 발생했습니다. 관리자에게 문의하세요.")

    def _record_successful_transaction(self, details: PaymentDetails, transaction_id: str):
        """
        [내부 로직] 트랜잭션 성공 후 DB에 기록하고 사용자 권한을 부여하는 Side Effect 함수입니다.
        실제로는 ORM 호출 및 여러 서비스 간의 커밋이 필요합니다.
        """
        logging.info(f"✅ [DB Write]: {details.user_id}에게 {details.amount:.0f}{details.currency}에 대한 결제 완료 기록 및 진단 보고서 접근 권한을 부여했습니다.")