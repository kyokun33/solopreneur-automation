# src/services/payment_gateway_service.py
"""
PG 연동 서비스 레이어. 모든 트랜잭션은 이 스크립트 내부의 예외 처리(Exception Handling)를 거쳐야 합니다.
모든 실패 시나리오는 재시도 로직 또는 사용자에게 명확한 피드백으로 이어져야 합니다.
"""

import time
from typing import Dict, Any
# from src.models.loss_calculation_schema import TransactionResult # (가정)

class PaymentGatewayError(Exception):
    """PG 연동 중 발생할 수 있는 커스텀 예외 클래스."""
    def __init__(self, message: str, pg_code: Optional[str] = None, is_recoverable: bool = False):
        super().__init__(message)
        self.pg_code = pg_code # PG사 오류 코드 기록 (Audit Trail에 필수)
        self.is_recoverable = is_recoverable

class PaymentService:
    """PG 연동 및 트랜잭션 관리를 담당하는 서비스 클래스."""

    MAX_RETRIES = 3 # 재시도 최대 횟수
    RETRY_DELAY_SECONDS = 2 # 재시도 간 지연 시간

    @staticmethod
    def process_purchase(user_data: Dict[str, Any], amount: float, tokenized_payment: str) -> Dict[str, Any]:
        """
        핵심 결제 로직. PG 연동 시나리오별 예외 처리를 담당합니다.
        """
        for attempt in range(PaymentService.MAX_RETRIES):
            try:
                print(f"--- [Attempt {attempt + 1}] Payment processing started...")
                # --- 실제 외부 API 호출 부분 (가정) ---
                response = PaymentService._call_external_pg(tokenized_payment, amount)
                
                if response.get("status") == "SUCCESS":
                    return {"success": True, "message": "결제 성공!", "transaction_id": response.get("tx_id")}
                else:
                    # PG사에서 명시적으로 실패 코드를 반환하는 경우 (가장 일반적)
                    raise PaymentGatewayError(
                        f"PG 서비스 오류 발생: {response.get('message')}", 
                        pg_code=response.get("error_code"),
                        is_recoverable=(response.get("retry", False)) # 재시도 가능한지 여부 판단
                    )

            except PaymentGatewayError as e:
                # --- PG사 오류 처리 로직 (Failures Handling) ---
                print(f"[WARN] 트랜잭션 실패 감지: {e} (재시도 가능: {e.is_recoverable})")
                if not e.is_recoverable and attempt < PaymentService.MAX_RETRIES - 1:
                    # 복구 불가능한 오류이지만, 남은 시도가 있다면 대기 후 재시도
                    time.sleep(PaymentService.RETRY_DELAY_SECONDS)
                    continue
                else:
                    # 최종 실패 처리 (사용자에게 보여줄 메시지 준비)
                    return {"success": False, "message": f"최종 결제 실패: {e}. 잠시 후 다시 시도해주세요.", "pg_error_code": e.pg_code}

            except TimeoutError:
                # 1. [Timeout Failure] 네트워크/API 응답 지연
                if attempt < PaymentService.MAX_RETRIES - 1:
                    print("네트워크 타임아웃 감지. 재시도합니다.")
                    time.sleep(PaymentService.RETRY_DELAY_SECONDS)
                    continue
                else:
                    return {"success": False, "message": "API 응답 시간이 초과되었습니다. 네트워크를 확인해주세요.", "pg_error_code": "TIMEOUT"}

            except Exception as e:
                # 5. [System Failure] 예상치 못한 시스템 오류 (DB 커넥션 끊김 등)
                print(f"[FATAL] 치명적 시스템 오류 발생: {e}")
                return {"success": False, "message": "서버 측에서 알 수 없는 오류가 발생했습니다. 관리자에게 문의해주세요.", "pg_error_code": "SYSTEM_ERROR"}

        # 모든 시도 실패 시 최종 반환값
        return {"success": False, "message": "최대 재시도 횟수 초과로 결제에 실패했습니다.", "pg_error_code": "MAX_RETRIES_EXCEEDED"}


    @staticmethod
    def _call_external_pg(token: str, amount: float) -> Dict[str, Any]:
        """
        외부 PG API를 호출하는 모의 함수 (Mock Function). 
        실제 환경에서는 httpx.post() 등을 사용합니다.
        테스트 시나리오에 따라 이 함수의 반환값을 조작하여 테스트할 수 있습니다.
        """
        # --- 아래 주석을 풀거나, 전역 상태를 변경하여 원하는 오류 시나리오를 강제로 발생시킬 수 있음 ---
        # if token == "DECLINE_CARD": 
        #     return {"status": "FAILURE", "error_code": "4001", "message": "카드사 거절: 잔액 부족.", "retry": False} # 실패 시나리오 1
        # if token == "TIMEOUT":
        #     raise TimeoutError("Connection timed out.") # 실패 시나리오 2 (Exception)
        # if token == "AUTH_FAIL":
        #     return {"status": "FAILURE", "error_code": "4003", "message": "인증 정보 불일치.", "retry": False} # 실패 시나리오 3
        # if amount > 10000:
        #     return {"status": "FAILURE", "error_code": "5002", "message": "시스템 과부하로 트랜잭션 거부됨. 잠시 후 재시도하세요.", "retry": True} # 실패 시나리오 4 (재시도 가능)
        # if token == "FRAUD_DETECTED":
        #     return {"status": "FAILURE", "error_code": "5001", "message": "Anti-Fraud 시스템에 의해 거래가 차단되었습니다.", "retry": False} # 실패 시나리오 5 (복구 불가능)

        # 기본 성공 케이스
        print("--- [Mock PG] Success. Mocking successful external API call.")
        return {"status": "SUCCESS", "tx_id": f"TX-{int(time.time())}", "message": "Success"}