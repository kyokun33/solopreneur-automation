# src/services/payment_service.py
import uuid
from typing import Dict, Any
import logging

logging.basicConfig(level=logging.INFO)

class PaymentGatewayError(Exception):
    """외부 PG 연동 실패 시 발생하는 커스텀 예외."""
    pass

class DataValidationError(Exception):
    """필수 데이터 누락 또는 유효성 검사 실패 시 발생하는 커스텀 예외."""
    pass

def generate_transaction_id() -> str:
    """트랜잭션의 무결성을 보장하는 고유 식별자 생성. [근거: 지난 의사결정 로그]"""
    return f"TXN-{uuid.uuid4().hex[:12].upper()}"

def process_payment(payload: Dict[str, Any], is_mocking_failure: bool = False) -> str:
    """
    핵심 결제 트랜잭션 처리 로직. 
    성공/실패 시나리오를 모두 커버하도록 설계됨.
    """
    # 1. 전역 트랜잭션 ID 생성 (가장 먼저, 반드시 발생해야 함)
    transaction_id = generate_transaction_id()
    logging.info(f"[{transaction_id}] - 트랜잭션 시작.")

    try:
        # 2. 데이터 유효성 검사 (Data Validation Gate)
        if not payload.get('amount') or payload['amount'] <= 0:
            raise DataValidationError("결제 금액이 유효하지 않거나 누락되었습니다.")

        # 3. 외부 PG 연동 시뮬레이션 및 실패 강제 주입
        if is_mocking_failure:
             logging.warning(f"[{transaction_id}] - [MOCK FAILURE] 외부 게이트웨이 통신 오류를 시뮬레이션합니다.")
             raise PaymentGatewayError("PG Gateway Timeout or Connection Refused.")

        # 4. (성공) PG 연동 성공 로직 시뮬레이션
        logging.info(f"[{transaction_id}] - PG 결제 승인 요청 성공. 금액: {payload['amount']}")

        # 5. DB 기록 및 최종 트랜잭션 완료 처리
        # 실제 환경에서는 여기서 await db.record_transaction(...) 등의 비동기 호출이 발생함.
        logging.info(f"[{transaction_id}] - 데이터베이스에 성공적으로 기록되었습니다.")
        return transaction_id

    except DataValidationError as e:
        # 실패 시나리오 1: 사용자 입력/데이터 오류 처리
        logging.error(f"[{transaction_id}] [DATA ERROR] 트랜잭션 실패 (Validation): {e}")
        # 여기서 법무팀 승인에 따른 명확한 에러 코드를 반환해야 함.
        return f"{transaction_id}:FAILED:{str(e)}"

    except PaymentGatewayError as e:
        # 실패 시나리오 2: 외부 시스템 오류 처리 (PG 연동 문제)
        logging.critical(f"[{transaction_id}] [CRITICAL ERROR] 트랜잭션 실패 (Payment Gateway): {e}")
        # 사용자에게 제공할 경고 메시지 생성 및 재시도 유도 로직 필요.
        return f"{transaction_id}:FAILED:{str(e)}"

    except Exception as e:
        # 실패 시나리오 3: 예상치 못한 시스템 오류 처리 (Catch-all)
        logging.critical(f"[{transaction_id}] [SYSTEM CRASH] 알 수 없는 시스템 오류 발생: {type(e).__name__}: {str(e)}")
        return f"{transaction_id}:FAILED:UNKNOWN:{str(e)}"

# End of payment_service.py