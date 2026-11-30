# src/models/loss_calculation_schema.py
"""
Loss Calculation 및 Diagnostic Report 구매 관련 데이터 모델 정의 (SQLAlchemy/Pydantic 기반).
핵심 엔티티: 사용자, 손실 계산 로그, 트랜잭션 시도 기록.
"""

from typing import Optional
from datetime import datetime
from pydantic import BaseModel, Field # Pydantic을 사용하여 API 요청/응답 스키마 정의 (Validation Layer)

# --- 1. 핵심 데이터 모델 (Pydantic Schemas - API Contract) ---

class UserInput(BaseModel):
    """사용자 입력: 손실 계산에 필요한 최소 정보."""
    user_id: str = Field(..., description="로그인한 사용자 고유 ID.")
    exposure_time_hours: float = Field(..., gt=0, description="노출된 시간 (시간 단위).")
    risk_factor_score: int = Field(..., ge=1, le=100, description="리스크 인지 점수 (1~100).")

class LossCalculationInput(BaseModel):
    """손실 계산 API 요청 본문."""
    input_data: UserInput
    loss_rate_source: str = Field("HighRiskSector", description="기준이 되는 손실률 출처.")

class CalculatedLossOutput(BaseModel):
    """손실 계산 API 응답 본문."""
    estimated_loss_amount: float = Field(..., description="산정된 총 예상 손실 금액 (USD).")
    risk_level: str = Field(..., enum=["Low", "Medium", "High", "Critical"], description="사용자 리스크 레벨.")
    recommendation: str = Field(..., description="다음 행동에 대한 권장 메시지.")

class PurchaseAttemptInput(BaseModel):
    """보고서 구매 시도 API 요청 본문."""
    user_id: str
    report_tier: str = Field("Mini-Diagnostic", description="구매하려는 보고서 등급 (Mini, Pro, Premium).")
    payment_details: dict # 실제 환경에서는 토큰화된 결제 정보가 들어와야 함

class TransactionResult(BaseModel):
    """거래 시도 API 응답 본문."""
    success: bool = Field(..., description="거래 성공 여부.")
    transaction_id: Optional[str] = Field(None, description="성공 시 거래 고유 ID.")
    message: str = Field(..., description="시스템 메시지 (성공/실패 사유).")

# --- 2. DB 엔티티 스키마 (가정적 SQLAlchemy 모델) ---

class UserAccountModel:
    """DB 레벨의 사용자 정보."""
    user_id: str # Primary Key
    created_at: datetime = datetime.now()
    last_activity: datetime = None

class LossCalculationLogModel:
    """손실 계산 기록 (Audit Log)."""
    log_id: int # Primary Key
    user_id: str # Foreign Key to UserAccountModel
    calculation_data: dict
    estimated_loss: float
    calculated_at: datetime = datetime.now()

class TransactionAttemptLogModel:
    """결제 시도 기록 (Audit Log). 트랜잭션 무결성 확보에 필수."""
    attempt_id: int # Primary Key
    user_id: str # Foreign Key to UserAccountModel
    report_tier: str
    amount_requested: float
    status: str = Field(..., enum=["PENDING", "SUCCESS", "FAILED"])
    failure_reason: Optional[str] = None # 실패 시 PG사 코드 기록