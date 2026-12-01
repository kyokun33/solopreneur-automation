import logging
from datetime import datetime
from typing import Optional, Dict, Any

# ⚠️ 중요: 실제 운영 환경에서는 SQLAlchemy 또는 Django ORM 등을 사용하여 DB 연결 및 트랜잭션 관리를 해야 합니다.
# 여기서는 구조와 로직 흐름을 보여주기 위해 Mock Database를 사용합니다.
_LOG_DATABASE = []

def _log_to_db(data: Dict[str, Any]):
    """실제 DB에 데이터를 기록하는 역할을 모방한 내부 함수."""
    global _LOG_DATABASE
    if data['transaction_uuid'] and data['user_id']: # 핵심 필드 유효성 검사
        _LOG_DATABASE.append(data)
        logging.info(f"✅ [LGA Log] Transaction {data['transaction_uuid']} logged successfully.")

def log_legal_gate_failure(
    transaction_uuid: str, 
    user_id: Optional[str], 
    session_id: str, 
    reason: str = "Unknown Failure",
    http_status_code: int = 403
) -> None:
    """
    법적 게이트(Legal Gate) 통과 실패 시 필수적으로 호출하는 로깅 함수.
    이 함수는 트랜잭션 흐름을 강제 종료시키는 역할을 수행합니다.
    """
    log_data = {
        "transaction_uuid": transaction_uuid,
        "timestamp_utc": datetime.utcnow().isoformat() + 'Z',
        "user_id": user_id if user_id else "ANON",
        "session_id": session_id,
        "status": "FAILURE", # 실패 상태 명시
        "http_status_code": http_status_code,
        "failure_reason": reason, # 공포감 극대화에 활용할 구체적 이유 기록
    }
    _log_to_db(log_data)

def log_successful_transaction(
    transaction_uuid: str, 
    user_id: Optional[str], 
    session_id: str, 
    amount: float, 
    status: str = "SUCCESS"
) -> None:
    """성공적인 트랜잭션 완료 시 로깅합니다."""
    log_data = {
        "transaction_uuid": transaction_uuid,
        "timestamp_utc": datetime.utcnow().isoformat() + 'Z',
        "user_id": user_id if user_id else "ANON",
        "session_id": session_id,
        "status": status, # 성공 상태 명시
        "amount": amount, 
    }
    _log_to_db(log_data)

def get_all_logs():
    """테스트 또는 검증을 위해 모든 기록된 로그를 반환합니다."""
    return _LOG_DATABASE

# [근거: 현빈님의 사양서에 따른 필수 필드 정의]
# 이 모듈의 존재 이유 자체가 법적 추적 가능성을 강제하기 위함입니다.