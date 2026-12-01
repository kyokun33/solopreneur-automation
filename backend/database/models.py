from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, func
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime

Base = declarative_base()

# 1. 법적 동의 기록 (Consent Record) - 핵심 트랜잭션 데이터
class ConsentRecord(Base):
    __tablename__ = "consent_records"
    id = Column(Integer, primary_key=True, index=True)
    user_session_id = Column(String, unique=True, index=True) # 세션 식별자 (가장 중요)
    timestamp = Column(DateTime, default=datetime.utcnow)
    funnel_step_reached = Column(String, nullable=False) # 'Loss Recognition', 'Failure State', etc.
    consent_granted = Column(Boolean, nullable=False) # True: 동의 완료, False: 중단/실패
    loss_scorecard_value = Column(Float, default=0.0) # 최종 계산된 손실액 기록 (Loss Score)
    final_action = Column(String, null='') # 예: 'Purchase', 'Exit', 'View Details'

# 2. 시스템 오류 로그 (Error Log) - Webhook 실패 처리용
class ErrorLog(Base):
    __tablename__ = "error_logs"
    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
    source_service = Column(String, nullable=False) # 예: 'Payment Gateway', 'Webhook Endpoint'
    http_status_code = Column(Integer, nullable=False) # 4xx or 5xx
    error_message = Column(String, nullable=True) # 구체적인 에러 메시지 (필수 기록 대상)
    payload_snippet = Column(String, nullable=True) # 문제가 된 요청 페이로드 일부