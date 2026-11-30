# services/transaction_service.py

import uuid
from typing import Dict, Optional
import time

# =============================================
# ⚙️ Mock External Services (외부 의존성 모킹)
# 실제 환경에서는 외부 라이브러리(PG SDK, DB ORM)를 사용합니다.
# =============================================

def mock_db_record_lead(user_data: Dict) -> bool:
    """
    [1. 리드 DB 기록 로직]
    체크리스트 제출 데이터를 수집하여 CRM/DB에 저장하는 시뮬레이션 함수입니다.
    실제로는 SQLAlchemy 세션을 사용하거나, 외부 API 호출이 필요합니다.
    """
    print(f"[DB LOG] ✅ 성공적으로 잠재 고객 리드를 기록했습니다: {user_data['email']}")
    # 실제 로직: session.add(LeadModel(**user_data)); session.commit()
    return True

def mock_assign_transaction_id(disclaimer_agreed: bool) -> str:
    """
    [2. 트랜잭션 ID 할당 모듈]
    법적 동의 여부와 무관하게 고유한 트랜잭션 ID를 생성합니다.
    이 ID는 모든 로깅과 결제 과정에서 추적 가능해야 합니다.
    """
    txn_id = str(uuid.uuid4())
    print(f"[TXN LOG] ✨ 법적 동의 여부 확인 완료. 고유 트랜잭션 ID를 할당합니다: {txn_id}")
    return txn_id

def mock_payment_gateway_charge(amount: float, txn_id: str) -> bool:
    """
    [3. 결제 실패 시나리오]
    실제 PG사 API 호출을 모킹합니다. 특정 조건을 만족하면 강제로 실패를 발생시킵니다.
    테스트 용이성을 위해 전역 변수 또는 외부 설정으로 실패 여부를 제어할 수 있습니다.
    """
    global MOCK_PG_FAILURE_FLAG
    if MOCK_PG_FAILURE_FLAG:
        print(f"[PG ERROR] 💔 결제 게이트웨이 오류 발생! (Mock Failure)")
        # 실제 PG사 에러 코드와 함께 예외를 발생시키는 것이 이상적입니다.
        raise ConnectionError("Payment Gateway Timeout or Card Rejection.")
    
    print(f"[PG SUCCESS] 🎉 {amount:,.0f}원 결제 성공. 트랜잭션 ID: {txn_id}")
    return True

# =============================================
# 🚀 Core Transaction Service Layer (메인 비즈니스 로직)
# =============================================

MOCK_PG_FAILURE_FLAG = True  # 초기 테스트를 위해 결제 실패 상태로 설정합니다.

def process_purchase_flow(user_data: Dict, amount: float, max_retries: int = 3):
    """
    핵심 구매 플로우를 실행하는 메인 서비스 함수입니다.
    법적 검증 -> 리드 확보 -> 결제 시도 -> 예외 처리까지의 모든 단계를 제어합니다.
    """
    print("="*60)
    print(f"🚀 [FLOW START] 사용자의 구매 플로우를 시작합니다. 금액: {amount:,.0f}원")
    print("="*60)

    # 1. 법적 고지 동의 강제 확인 (가장 먼저 검증해야 할 것)
    if not user_data.get('disclaimer_agreed', False):
        print("\n[🛑 FAILURE] 핵심 로직 오류: 사용자가 '법적 이용약관 및 리스크 경고'에 동의하지 않았습니다.")
        print("          -> 구매 프로세스를 중단하고, 명확한 법적 고지(Disclaimer Gate) 화면으로 강제 유도해야 합니다.")
        return {"status": "failed", "reason": "Legal Consent Missing"}

    # 2. 리드 데이터 기록 (비동기적으로 처리 가능하지만, 트랜잭션 성공 전 시도)
    try:
        mock_db_record_lead(user_data)
    except Exception as e:
        print(f"[WARNING] ⚠️ 경고: DB 리드 기록 실패. 플로우는 계속 진행합니다. (오류: {e})")

    # 트랜잭션 ID 할당 (가장 먼저 고유 ID를 확보해야 모든 로깅이 가능함)
    transaction_id = mock_assign_transaction_id(user_data['disclaimer_agreed'])
    
    attempt = 0
    while attempt < max_retries:
        try:
            # 3. 결제 시도
            if attempt > 0:
                print(f"\n[RETRY] 🔄 {attempt+1}번째 재시도를 시작합니다...")

            mock_payment_gateway_charge(amount, transaction_id)
            
            # 성공했을 경우 (가장 중요한 부분!)
            return {"status": "success", "transaction_id": transaction_id, "message": f"구매가 완료되었습니다. ID: {transaction_id}"}

        except ConnectionError as e:
            attempt += 1
            if attempt < max_retries:
                # [Payment Failure Scenario] 실패 경고 및 재시도 유도 로직
                print(f"\n[🚨 PAYMENT FAILURE] 결제 오류가 발생했습니다. (오류 메시지: {e})")
                print("          -> 사용자에게 '카드 정보 확인' 또는 '다른 결제 수단 선택'을 요청하고, 5초 후 재시도를 유도합니다.")
                time.sleep(1) # 실제로는 UI 로딩 시간을 가정
            else:
                # 최대 시도 횟수 초과 시 최종 실패 처리
                return {"status": "failed", "reason": f"최대 {max_retries}회 재시도에도 결제에 실패했습니다.", "transaction_id": transaction_id}

        except Exception as e:
            # 예상치 못한 시스템 오류 (DB 다운, 서버 500 등)
            return {"status": "failed", "reason": f"예상치 못한 시스템 오류 발생: {type(e).__name__}"}


# =============================================
# 🧪 테스트 실행 블록 (Testing Block)
# =============================================

if __name__ == "__main__":
    print("\n" + "="*60)
    print("✨ [TEST CASE 1] 성공 시나리오: 모든 것이 정상적으로 작동할 때")
    MOCK_PG_FAILURE_FLAG = False # PG를 성공 상태로 리셋
    test_user_success = {'email': 'success@example.com', 'disclaimer_agreed': True}
    result_success = process_purchase_flow(test_user_success, 49.00)
    print("\n[RESULT] 최종 상태:", result_success)

    time.sleep(2)

    print("\n" + "="*60)
    print("🚨 [TEST CASE 2] 실패 시나리오: 결제 게이트웨이 오류 발생 및 재시도")
    MOCK_PG_FAILURE_FLAG = True # PG를 실패 상태로 리셋
    test_user_failure = {'email': 'fail@example.com', 'disclaimer_agreed': True}
    result_failure = process_purchase_flow(test_user_failure, 49.00)
    print("\n[RESULT] 최종 상태:", result_failure)

    time.sleep(2)
    
    print("\n" + "="*60)
    print("⛔ [TEST CASE 3] 실패 시나리오: 법적 고지 미동의 (가장 치명적인 오류)")
    MOCK_PG_FAILURE_FLAG = False # 결제 성공 여부는 중요하지 않음
    test_user_no_consent = {'email': 'noconsent@example.com', 'disclaimer_agreed': False}
    result_no_consent = process_purchase_flow(test_user_no_consent, 49.00)
    print("\n[RESULT] 최종 상태:", result_no_consent)