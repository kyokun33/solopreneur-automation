# f:\1인기업\services\mock_payment_gateway.py
from typing import Optional, Dict
import time
import random

class PaymentGatewayError(Exception):
    """PG 연동 시 발생하는 모든 오류를 캡슐화하는 커스텀 예외."""
    def __init__(self, message: str, code: int = 500):
        super().__init__(message)
        self.code = code

class MockPaymentGateway:
    """
    실제 PG 연동을 모방한 테스트용 게이트웨이.
    QA 단계에서 특정 실패 시나리오를 강제 재현하는 것이 목표입니다.
    """
    def __init__(self, api_key: Optional[str] = None):
        # 실제 환경에서는 키가 반드시 필요하지만, Mock은 구조 검증용으로만 사용합니다.
        self.api_key = api_key
        print(f"[MockGateway] 초기화 완료. API Key (Use for testing only): {self.api_key[:5]}...")

    def process_payment(
        self, 
        amount: float, 
        token: str, 
        user_id: int, 
        scenario: str = "SUCCESS" # 테스트 시나리오를 강제 지정 (SUCCESS, INVALID_TOKEN, TIMEOUT)
    ) -> Dict[str, any]:
        """
        결제 요청을 처리하는 핵심 메서드. scenario에 따라 결과가 달라집니다.

        Args:
            amount: 결제 금액.
            token: 클라이언트에서 받아온 결제 토큰.
            user_id: 사용자 ID.
            scenario: 강제 재현할 테스트 시나리오 ('SUCCESS', 'INVALID_TOKEN', 'TIMEOUT').
        """
        print(f"\n--- [MockPaymentGateway] Payment Attempt Start ---")

        if scenario == "INVALID_TOKEN":
            time.sleep(0.1)
            raise PaymentGatewayError("제공된 결제 토큰이 유효하지 않거나 만료되었습니다.", code=401)
        
        elif scenario == "TIMEOUT":
            print("[MockPaymentGateway] 네트워크 지연 시뮬레이션...")
            time.sleep(2.5) # 실제로는 타임아웃으로 잡히기 전에 오랜 시간 대기시킵니다.
            raise PaymentGatewayError("PG 게이트웨이 연결 시간 초과 (Timeout).", code=504)

        elif scenario == "FAILED_BUSINESS":
            time.sleep(0.1)
            # 비즈니스 로직상 결제 실패 (예: 한도 초과, 계정 정지)
            raise PaymentGatewayError("결제사에서 거부된 거래입니다. 잔액 또는 계정을 확인해주세요.", code=402)

        elif scenario == "SUCCESS":
            if not token or len(token) < 10:
                 # 안전장치: 토큰이 너무 짧으면 무조건 실패 처리 (Mock 테스트 강화)
                raise PaymentGatewayError("토큰 길이 검증 실패.", code=400)

            print(f"[SUCCESS] {amount:.2f} 원 결제 성공. 트랜잭션 ID: TXN_{random.randint(1000, 9999)}")
            return {"success": True, "transaction_id": f"TXN_{random.randint(1000, 9999)}", "status": "COMPLETED"}
        
        else:
            raise NotImplementedError("지원하지 않는 테스트 시나리오입니다.")

# QA를 위한 가짜 로직을 포함하는 클래스 분리 (Optional, 하지만 구조화가 좋음)
def run_qa_test(gateway: MockPaymentGateway, test_case: str):
    """특정 테스트 케이스를 실행하고 예외 처리를 검증하는 함수."""
    print("\n=============================================")
    print(f"=== [QA Test] '{test_case}' 시나리오 재현 시작 ===")
    try:
        # MockGateway 호출 및 예외 포착 로직을 테스트합니다.
        result = gateway.process_payment(1000.0, "valid_mock_token", 1234, scenario=test_case)
        print("✅ [TEST PASS] 예상치 못한 성공입니다. 플로우를 재검토하세요.")
    except PaymentGatewayError as e:
        if test_case == "SUCCESS" and not isinstance(e, PaymentGatewayError): # 성공 시 예외가 발생하면 안 됨
             print(f"❌ [TEST FAIL] 예상치 못한 실패! 에러 코드 {e.code}: {e}")
        else:
            # PG 오류를 포착하고, 이 오류 코드를 바탕으로 사용자에게 적절한 메시지를 보여주는지 검증합니다.
            print(f"✅ [TEST PASS] 성공적으로 예외가 포착되었습니다. (Error Code: {e.code})")
    except Exception as e:
        # 예상치 못한 시스템 에러 처리 로직 테스트
        print(f"❌ [CRITICAL FAIL] 예측 불가능한 시스템 에러 발생: {type(e).__name__}")
    finally:
        print("=============================================")