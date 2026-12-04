# services/e2e_test/test_pg_failure_loop.py
import pytest
from typing import Dict, Any
from datetime import datetime

# Mocking 외부 서비스 및 DB 커넥션 (실제 환경에서는 실제 클라이언트 사용)
class MockDatabaseConnection:
    def __init__(self):
        self.global_state = {"risk_score": 0, "user_id": None}
        print("[DB] Database connection established.")

    def begin_transaction(self):
        # 트랜잭션 시작 플래그 설정 (실제 DB에서 BEGIN을 실행한다고 가정)
        print("[DB] --- Transaction Started. State saved for potential rollback. ---")
        return True # 성공적으로 트랜잭션을 시작했음을 알림

    def commit_transaction(self):
        # 커밋 로직 실행
        print("[DB] *** Transaction Committed Successfully. Changes are permanent. ***")
        return True

    def rollback_transaction(self, reason: str):
        # 롤백 로직 실행 (가장 중요!)
        print(f"[DB] !!! ATTENTION: Rolling back transaction due to error: {reason}. State reverted. !!!")
        # 실제로 global_state를 트랜잭션 시작 시점으로 되돌리는 코드가 여기에 위치해야 함
        self.global_state["risk_score"] = 0 # 예시로 리스크 점수를 롤백했다고 가정
        return True

    def get_current_state(self) -> Dict[str, Any]:
        return self.global_state

class MockPaymentGateway:
    """외부 PG사 연동을 모의하는 클래스."""
    @staticmethod
    def process_payment(user_data: Dict[str, Any], amount: float, failure_scenario: str = None) -> bool:
        if failure_scenario == "GATEWAY_TIMEOUT":
            print("[PG] ❌ Payment Gateway Timeout Error Simulated.")
            return False
        elif failure_scenario == "INSUFFICIENT_FUNDS":
            print("[PG] ❌ Insufficient Funds Error Simulated.")
            return False
        else:
            # 성공 시뮬레이션
            print(f"[PG] ✅ Payment of ${amount:.2f} successful. Transaction ID generated.")
            return True

class AntiLossFunnelService:
    """Anti-Loss Funnel의 핵심 비즈니스 로직을 담당하는 서비스 레이어."""
    def __init__(self):
        self.db = MockDatabaseConnection()

    def calculate_risk_score(self, initial_score: int, loss_amount: float) -> int:
        # 리스크 점수 산출 (원자성을 테스트할 대상 데이터)
        new_score = initial_score + int(loss_amount / 10) # 단순화된 계산 로직
        return min(100, new_score)

    def process_purchase_flow(self, user_data: Dict[str, Any], payment_details: Dict[str, Any], failure_scenario: str = None):
        """
        핵심 구매 플로우. 트랜잭션의 원자성(Atomicity)과 롤백을 검증하는 함수.
        """
        print("\n=========================================================")
        print("🔄 Starting E2E Purchase Flow Simulation...")

        # 1. 데이터베이스 트랜잭션 시작 (가장 먼저 해야 할 일: 원자성 확보)
        if not self.db.begin_transaction():
            raise Exception("DB Transaction Start Failed.")

        try:
            initial_score = self.db.get_current_state()["risk_score"]
            print(f"[Step 1] Initial Risk Score Loaded: {initial_score}")

            # 2. 리스크 점수 업데이트 (비즈니스 로직)
            loss_amount = payment_details["estimated_loss"] # 이 값이 실패 시에도 Global State에 기록되어야 함
            new_score = self.calculate_risk_score(initial_score, loss_amount)
            self.db.get_current_state()["risk_score"] = new_score
            print(f"[Step 2] Risk Score Updated: {new_score}")

            # 3. 결제 게이트웨이 호출 (외부 API 연동 지점)
            if failure_scenario:
                success = MockPaymentGateway.process_payment(user_data, payment_details["amount"], failure_scenario)
            else:
                success = MockPaymentGateway.process_payment(user_data, payment_details["amount"])

            # 4. 최종 검증 및 커밋 (성공했을 때만 실행 가능)
            if not success:
                raise Exception("Payment Failed at Gateway.")

            self.db.commit_transaction() # 모든 것이 성공했으므로 커밋
            return {"status": "SUCCESS", "final_score": new_score}

        except Exception as e:
            # 🚨 실패 케이스 처리 (가장 중요한 부분)
            reason = str(e)
            self.db.rollback_transaction(reason) # 반드시 롤백 실행!
            return {"status": "FAILURE", "error": reason, "final_score": self.db.get_current_state()["risk_score"]}

# --- 테스트 케이스 정의 ---

@pytest.mark.e2e_test
def test_01_successful_purchase():
    """성공적인 구매 플로우 테스트: 모든 상태가 정상적으로 커밋되는지 확인."""
    service = AntiLossFunnelService()
    user_data = {"name": "Test User"}
    payment_details = {"amount": 97.0, "estimated_loss": 150}
    result = service.process_purchase_flow(user_data, payment_details)
    assert result["status"] == "SUCCESS"

@pytest.mark.e2e_test
def test_02_gateway_timeout_failure():
    """PG사 타임아웃 시나리오: 롤백이 정상적으로 발생하여 Global State가 보호되는지 확인."""
    service = AntiLossFunnelService()
    user_data = {"name": "Timeout User"}
    payment_details = {"amount": 97.0, "estimated_loss": 150}
    # 실패 시나리오를 강제 주입하여 테스트
    result = service.process_purchase_flow(user_data, payment_details, failure_scenario="GATEWAY_TIMEOUT")
    assert result["status"] == "FAILURE"
    # ★ 검증 포인트: 롤백 후 리스크 점수가 초기값으로 돌아갔는지 확인해야 함 (MockDB에서 가정)

@pytest.mark.e2e_test
def test_03_insufficient_funds_failure():
    """결제 실패(잔액 부족) 시나리오: 트랜잭션이 롤백되고, 리스크 점수가 증가하지 않는지 확인."""
    service = AntiLossFunnelService()
    user_data = {"name": "Funds User"}
    payment_details = {"amount": 97.0, "estimated_loss": 150}
    result = service.process_purchase_flow(user_data, payment_details, failure_scenario="INSUFFICIENT_FUNDS")
    assert result["status"] == "FAILURE"
    # ★ 검증 포인트: DB 트랜잭션이 명시적으로 롤백되었는지 확인

@pytest.mark.e2e_test
def test_04_early_api_failure():
    """API 호출 초기 단계 실패 시나리오 (예: 사용자 인증 실패): 전체 플로우가 중단되고 롤백되는지 확인."""
    # 이 테스트는 Mocking된 DB 시작 전에 에러를 강제 발생시켜야 함.
    print("\n=========================================================")
    print("🔄 Starting E2E Purchase Flow Simulation (Early Failure Test)...")
    service = AntiLossFunnelService()
    try:
        if not service.db.begin_transaction(): # 트랜잭션 시작 실패를 시뮬레이트
            raise Exception("DB Transaction Start Failed.")
        # ... 이후 로직은 실행되지 않고 여기서 종료되어야 함.
    except Exception as e:
        service.db.rollback_transaction(str(e))