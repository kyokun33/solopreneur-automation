from typing import Literal, Dict, Any
from pydantic import BaseModel, Field
from datetime import datetime
from fastapi import FastAPI, HTTPException
import json
import logging

# Logging 설정 (실제 DB 로그처럼 보이게)
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

app = FastAPI(title="Funnel Tracking Gateway", version="1.0.0")


# ---------------------------------------------------
# [Schema Definition] 모든 채널의 이벤트를 담는 표준화된 구조체
# 원칙: Funnel Stage, Event Type, Value Data를 분리하여 관리해야 한다.
class UserEvent(BaseModel):
    """사용자 상호작용 이벤트 데이터 스키마."""
    user_id: str = Field(..., description="고유 사용자 식별자 (UUID 권장)")
    source_channel: Literal["youtube", "instagram", "website", "email"] = Field(..., description="이벤트가 발생한 출처 채널")
    funnel_stage: str = Field(..., description="현재 사용자가 위치한 Funnel 단계 (예: Awareness, Interest, Consideration)")
    event_type: Literal[
        "page_view", 
        "cta_click", 
        "quiz_submit", 
        "disclaimer_reject", 
        "purchase_attempt",
        "video_watch_start"
    ] = Field(..., description="발생한 구체적인 이벤트 유형")
    timestamp: datetime = Field(default_factory=datetime.now, description="이벤트 발생 시간 (UTC 권장)")
    metadata: Dict[str, Any] = Field({}, description="추가 컨텍스트 데이터 (예: 클릭된 버튼 ID, 퀴즈 응답 값 등)")


# ---------------------------------------------------
# [API Gateway Endpoint] 모든 요청을 받는 통합 게이트웨이
@app.post("/api/v1/track_event")
async def track_user_event(event: UserEvent):
    """
    모든 Funnel 관련 사용자 이벤트를 받아 중앙 DB에 기록하는 더미 엔드포인트.
    실제 환경에서는 여기서 데이터 검증, 전처리, 비즈니스 로직을 거친 후 
    DB 트랜잭션을 시작해야 함.
    """
    try:
        # 1. [Data Validation & Enrichment] (여기서 핵심 로직이 들어감)
        if event.event_type == "disclaimer_reject":
            # 중요 이벤트 검증: Disclaimer Gate를 거부하면 무조건 리드 확보로 간주할 수 없음.
            logging.warning(f"🚨 [HIGH RISK]: User {event.user_id} rejected disclaimer at stage {event.funnel_stage}. Flow broken.")
        
        if event.event_type == "cta_click":
            # CTA 클릭 데이터 분석: 어떤 가치에 대한 기대가 높은지 추적
            target = event.metadata.get("target")
            logging.info(f"✅ [SUCCESS]: User {event.user_id} clicked CTA for '{target}' at stage {event.funnel_stage}.")

        # 2. [Database Simulation] (실제 DB 호출을 대체)
        # 여기에서 SQLAlchemy 또는 ORM을 사용하여 FunnelDB에 기록한다고 가정한다.
        logging.info(f"💾 [DB WRITE]: Successfully logged event for User {event.user_id} from {event.source_channel}.")

        return {"status": "success", "message": f"Event recorded successfully for user {event.user_id}."}

    except Exception as e:
        logging.error(f"❌ [GATEWAY ERROR]: Failed to process event data. Error: {e}")
        raise HTTPException(status_code=500, detail="Internal server error during event processing.")


# ---------------------------------------------------
# [테스트용 Root Endpoint] 게이트웨이 상태 확인
@app.get("/api/v1/health")
def health_check():
    return {"status": "ok", "service": "Funnel Tracking Gateway API"}

# FastAPI를 실행할 때 필요한 설명 추가
if __name__ == "__main__":
    import uvicorn
    print("="*60)
    print(f"🔥 Funnel Tracking Gateway 가동 준비 완료. (API 버전: {app.version})")
    print("⚠️ 주의: 이 코드는 Mock API 엔드포인트입니다. 실제 DB 연결 및 비즈니스 로직이 필요합니다.")
    print("="*60)
    # uvicorn.run(app, host='127.0.0.1', port=8000) # 실행 주석 처리