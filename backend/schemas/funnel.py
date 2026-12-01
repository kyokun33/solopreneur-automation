from pydantic import BaseModel, Field
from typing import Optional

# 1. 클라이언트가 Funnel의 단계를 거치며 서버로 보내는 데이터 구조 정의 (입력 스키마)
class LossScorecardData(BaseModel):
    session_id: str = Field(description="사용자의 고유 세션 ID")
    current_timestamp: Optional[str] = None
    time_loss_rate: float = Field(description="시간당 손실률 (예: 55.0)")
    risk_cost_factor: float = Field(description="리스크 비용 계수")

class FunnelTransactionPayload(BaseModel):
    # Anti-Loss Funnel의 핵심 로직을 담는 Payload
    session_id: str
    funnel_step: str = Field(description="현재 사용자가 도달한 단계 (예: 'Initial Load', 'Failure State', 'Disclaimer Gate')")
    is_consent_granted: bool = Field(description="법적 동의가 주어졌는지 여부")
    loss_scorecard: Optional[float] = Field(description="최종 계산된 손실 점수 (Loss Score)")
    transaction_data: dict = Field(description="구매 시도 또는 액션 데이터 원본")

# 2. Webhook 실패 처리 시 서버가 기록할 에러 데이터를 정의하는 스키마 (입력/출력)
class ErrorWebhookPayload(BaseModel):
    source_service: str # 어느 서비스에서 문제가 발생했는지
    http_status_code: int # 실제 받은 HTTP 상태 코드
    raw_payload: dict = Field(description="문제의 원인이 된 요청 바디 전체")