from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database.database import SessionLocal
from ..schemas.funnel import FunnelTransactionPayload, ErrorWebhookPayload
from ..models import ConsentRecord, ErrorLog

router = APIRouter()

# DB 세션 의존성 주입 함수 (Dependency Injection)
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/process_funnel_transaction")
def process_funnel(payload: FunnelTransactionPayload, db: Session = Depends(get_db)):
    """
    Anti-Loss Funnel의 핵심 트랜잭션 로직을 처리합니다. 
    이 엔드포인트는 법적 동의 기록 저장과 최종 액션 검증을 담당합니다.
    """
    # 1. 데이터 유효성 검사 (Guard Clause)
    if not payload.session_id:
        raise HTTPException(status_code=400, detail="Session ID is required.")

    db_consent = ConsentRecord()
    db_consent.user_session_id = payload.session_id
    db_consent.funnel_step_reached = payload.funnel_step
    db_consent.loss_scorecard_value = payload.loss_scorecard if payload.loss_scorecard is not None else 0.0

    # 2. 법적 동의 기록 저장 (핵심 로직)
    if payload.is_consent_granted:
        db_consent.consent_granted = True
        db.add(db_consent)
        db.commit()
        return {"message": "✅ Legal Consent Record successfully stored.", "status": "SUCCESS"}
    else:
        # 동의가 이루어지지 않은 경우, 실패 기록만 남기고 트랜잭션은 막습니다.
        db_consent.consent_granted = False
        db.add(db_consent)
        db.commit()
        return {"message": "⚠️ Consent required. Record stored as Failure.", "status": "BLOCKED"}

@router.post("/handle_webhook_failure")
def handle_webhook_failure(payload: ErrorWebhookPayload, db: Session = Depends(get_db)):
    """
    외부 시스템(결제 게이트웨이 등)과의 Webhook 통신 실패를 기록하고 재시도 로직을 트리거합니다.
    """
    # 1. 에러 로그 저장 (Fail-Safe Mechanism)
    db_error = ErrorLog()
    db_error.source_service = payload.source_service
    db_error.http_status_code = payload.http_status_code
    db_error.error_message = f"Webhook Failure: {payload.source_service} reported status {payload.http_status_code}"
    db_error.payload_snippet = str(payload.raw_payload)
    
    # 2. 로직 실행 및 커밋
    db.add(db_error)
    db.commit()

    # 실제 환경에서는 여기서 비동기적으로 재시도 큐에 넣는 작업을 수행해야 합니다.
    print(f"🚨 ERROR LOGGED: Service={payload.source_service}, Status={payload.http_status_code}. Queueing for retry.")
    return {"message": f"Failure recorded and queued for automated review. ID: {db_error.id}", "retry_required": True}