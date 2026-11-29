# MockFunnelAPIService.py: Funnel 이벤트 로깅 과정을 시뮬레이션하는 더미 서비스 레이어
import json
from typing import Dict, Any, List

class FunnelEventLogger:
    """
    실제 funnle_events API 호출을 가로채서 이벤트를 기록하고 검증하기 위한 Mock 클래스.
    이벤트가 성공적으로 로깅되면 내부 리스트에 저장합니다.
    """
    def __init__(self):
        # 모든 Funnel 이벤트 로그를 담는 메모리 데이터베이스 역할
        self.recorded_events: List[Dict[str, Any]] = []

    def log_event(self, event_type: str, user_id: str, payload: Dict[str, Any]) -> bool:
        """
        특정 Funnel 이벤트를 기록하고, 로깅 성공 여부를 반환합니다.
        Args:
            event_type (str): 발생한 이벤트 유형 (e.g., 'disclaimer_gate_entered', 'quiz_started').
            user_id (str): 사용자 고유 ID.
            payload (dict): 추가 메타데이터 (예: 선택된 상품, 실패 이유).
        Returns:
            bool: 로깅 성공 여부.
        """
        event = {
            "timestamp": "2026-11-30T12:00:00Z", # 실제 구현 시점 시간으로 변경 필요
            "user_id": user_id,
            "event_type": event_type,
            "payload": payload
        }
        self.recorded_events.append(event)
        print(f"[MOCK LOG] Event logged successfully: {event_type}")
        return True

    def get_all_events(self) -> List[Dict[str, Any]]:
        """테스트 결과를 검증하기 위해 기록된 모든 이벤트를 반환합니다."""
        return self.recorded_events

# 전역 인스턴스를 사용하여 테스트 간 상태 공유를 용이하게 합니다.
mock_logger = FunnelEventLogger()

def funnle_events(event_type: str, user_id: str, payload: dict) -> bool:
    """외부에서 호출될 때 사용할 Funnel 이벤트 로깅 함수 (API Wrapper)."""
    return mock_logger.log_event(event_type, user_id, payload)