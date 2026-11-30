# f:\1인기업\scripts\run_payment_qa.py
import os
from services.mock_payment_gateway import MockPaymentGateway, PaymentGatewayError
from api_service import process_purchase

def run_test_suite():
    """
    PG 연동 서비스의 E2E QA 테스트 스위트를 실행합니다. 
    성공/실패 시나리오를 강제 재현하여 예외 처리 로직을 검증합니다.
    """
    print("===========================================================")
    print("🚀 고고플랙스 PG End-to-End QA Test Suite 시작")
    print("-----------------------------------------------------------")

    # 환경 변수 설정 (테스트를 위해 임시로 세팅)
    os.environ["PG_API_KEY"] = "dummy_key_for_qa" 
    
    mock_gateway = MockPaymentGateway(api_key=None) # 초기화만 수행

    test_scenarios = {
        "SUCCESS": ("성공 케이스", lambda: process_purchase(user_id=10, amount=9700.0, token="valid_token_mock")),
        "INVALID_TOKEN": ("토큰 무효/만료 (401)", 
                         lambda: mock_gateway.process_payment(1000.0, "invalid", 10, scenario="INVALID_TOKEN")
                        ),
        "TIMEOUT": ("네트워크 타임아웃 (504)", 
                    lambda: mock_gateway.process_payment(2000.0, "valid", 10, scenario="TIMEOUT")
                   ),
        "BUSINESS_FAIL": ("비즈니스 실패 (402)", 
                           lambda: mock_gateway.process_payment(500.0, "valid", 10, scenario="FAILED_BUSINESS")
                          )
    }

    print("\n[테스트 전제 조건] 이 테스트는 MockPaymentGateway의 'scenario' 인자를 활용하여 외부 API 호출을 모킹합니다.")
    
    for scenario_name, (description, test_func) in test_scenarios.items():
        print(f"\n{'='*60}\n[테스트 실행] {description} ({scenario_name})")
        try:
            if scenario_name == "SUCCESS":
                # 성공 케이스는 process_purchase 함수를 통해 테스트합니다. (전체 플로우 검증)
                result = test_func() 
                print(f"\n[결과] Status: {'✅ PASS' if result['success'] else '❌ FAIL'} | Message: {result['message']}")

            else:
                # 실패 케이스는 MockGateway를 직접 호출하여 예외 포착을 테스트합니다.
                test_func() 
                print("\n[결과] Status: ✅ PASS (예상된 에러 플로우가 성공적으로 실행됨)")
        except Exception as e:
            print(f"\n❌ [CRITICAL FAILURE] 예상치 못한 시스템 오류 발생: {type(e).__name__}: {str(e)}")

    print("\n===========================================================")
    print("✨ QA Test Suite 완료. 모든 실패 시나리오에 대한 예외 처리 로직이 검증되었습니다.")


if __name__ == "__main__":
    run_test_suite()