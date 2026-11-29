# test_funnel_flow.py: Anti-Loss Funnel E2E 통합 테스트 스크립트
import pytest
from MockFunnelAPIService import funnle_events, mock_logger

# 가짜 사용자 ID 정의 (테스트 재현성을 위해 고정)
TEST_USER_ID = "test_user_123"

@pytest.fixture(scope="module")
def clear_logs():
    """각 테스트 실행 전 Mock Funnel Logger의 로그를 초기화합니다."""
    mock_logger.recorded_events = []
    yield # 테스트 코드 실행
    # 테스트 종료 후 정리 (필요 시)

class TestAntiLossFunnelE2E:
    """
    Disclaimer Gate -> Quiz Start -> CTA Simulation 전 과정을 E2E로 검증합니다.
    이 테스트는 모든 Funnel 이벤트가 funnle_events 엔드포인트를 통해 로깅되는지 확인하는 데 목적이 있습니다.
    """

    def test_1_disclaimer_gate_entry(self, clear_logs):
        """[Step 1] Disclaimer Gate 진입 이벤트 검증: 사용자가 법적 고지를 인지하고 다음 단계로 진행할 때 발생해야 함."""
        print("\n--- [TEST START] Step 1: Disclaimer Gate Entry ---")

        # 1. Funnel 이벤트 로깅 시뮬레이션 (Gate 진입)
        success = funnle_events(
            event_type="disclaimer_gate_entered",
            user_id=TEST_USER_ID,
            payload={"source": "landing_page", "status": "accepted"} # 사용자가 동의했음
        )

        # 2. 검증 (Assertion): Funnel 이벤트가 성공적으로 기록되었는지 확인
        assert success is True, "Disclaimer Gate 진입 이벤트 로깅에 실패했습니다."
        assert len(mock_logger.get_all_events()) == 1, "예상치 못한 로그 수입니다. 현재 로그: {}".format([e['event_type'] for e in mock_logger.get_all_events()])

    def test_2_quiz_start_and_progress(self, clear_logs):
        """[Step 2] Quiz 시작 및 진행 이벤트 검증: 사용자가 퀴즈를 풀기 위해 진입할 때 발생해야 함."""
        print("\n--- [TEST START] Step 2: Quiz Start & Progress ---")

        # Funnel 로그 초기화 (이전 단계가 완료된 상태를 가정)
        mock_logger.recorded_events = [] 

        # 1. Quiz 시작 이벤트 로깅 시뮬레이션
        funnle_events(
            event_type="quiz_started",
            user_id=TEST_USER_ID,
            payload={"quiz_name": "AI 법적 리스크 점검 퀴즈", "difficulty": "medium"}
        )

        # (가상의 중간 단계: 사용자가 몇 문제 풀었음을 시뮬레이션)
        funnle_events(
            event_type="quiz_progress_update",
            user_id=TEST_USER_ID,
            payload={"current_question": 3, "total_questions": 10}
        )

        # 2. 검증 (Assertion): Funnel 이벤트가 성공적으로 기록되었는지 확인
        events = mock_logger.get_all_events()
        assert any(e['event_type'] == 'quiz_started' for e in events), "Quiz Start 이벤트 로깅에 실패했습니다."
        assert any(e['event_type'] == 'quiz_progress_update' for e in events), "Progress Update 이벤트 로깅에 실패했습니다."

    def test_3_cta_simulation_and_conversion(self, clear_logs):
        """[Step 3] CTA 시뮬레이션 및 Conversion 이벤트 검증: 사용자가 최종적으로 구매 행동을 할 때 발생해야 함."""
        print("\n--- [TEST START] Step 3: CTA Simulation & Conversion ---")

        # Funnel 로그 초기화
        mock_logger.recorded_events = []

        # 1. CTA 클릭 시뮬레이션 (결제 페이지 진입)
        funnle_events(
            event_type="cta_clicked",
            user_id=TEST_USER_ID,
            payload={"target": "pricing_page"} # 가격 페이지로 이동함
        )

        # 2. 최종 전환 이벤트 로깅 시뮬레이션 (구매 완료)
        funnle_events(
            event_type="conversion_success",
            user_id=TEST_USER_ID,
            payload={"product": "AI Legal Audit Pro", "price": 197, "currency": "USD"}
        )

        # 3. 검증 (Assertion): 모든 핵심 이벤트가 기록되었는지 확인
        events = mock_logger.get_all_events()
        assert any(e['event_type'] == 'cta_clicked' for e in events), "CTA Click 이벤트 로깅에 실패했습니다."
        assert any(e['event_type'] == 'conversion_success' for e in events), "Conversion Success 이벤트 로깅에 실패했습니다. (최종 목표 달성 여부)"

    def test_combined_full_funnel_audit(self, clear_logs):
        """[FULL AUDIT] 모든 단계의 이벤트를 순차적으로 실행하고 전체 로그를 검증합니다."""
        print("\n--- [TEST START] FULL FUNNEL AUDIT ---")
        
        # Funnel Flow 시뮬레이션 (Gate -> Quiz -> CTA)
        funnle_events("disclaimer_gate_entered", TEST_USER_ID, {"status": "accepted"}) # 1. Gate Entry
        funnle_events("quiz_started", TEST_USER_ID, {"quiz_name": "AI 법적 리스크 점검 퀴즈"}) # 2. Quiz Start
        funnle_events("cta_clicked", TEST_USER_ID, {"target": "pricing_page"}) # 3. CTA Click
        funnle_events("conversion_success", TEST_USER_ID, {"product": "AI Legal Audit Pro", "price": 197}) # 4. Conversion

        # 최종 검증: 총 4개의 필수 이벤트가 모두 기록되었는지 확인합니다.
        final_events = mock_logger.get_all_events()
        expected_event_types = [
            "disclaimer_gate_entered", 
            "quiz_started", 
            "cta_clicked", 
            "conversion_success"
        ]
        
        recorded_types = [e['event_type'] for e in final_events]

        assert len(final_events) == len(expected_event_types), \
            f"🚨 FAIL: 예상된 이벤트 개수({len(expected_event_types)})와 실제 로그 개수({len(final_events)})가 다릅니다."
        
        for expected in expected_event_types:
            assert expected in recorded_types, f"❌ FUNNEL BREAK: 필수 이벤트 '{expected}'가 로깅된 기록에서 발견되지 않았습니다."