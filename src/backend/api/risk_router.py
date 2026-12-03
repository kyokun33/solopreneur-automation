from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
import time

# --- 1. 스키마 정의 (Input/Output) ---
class RiskCalculationRequest(BaseModel):
    """위험 발생 정도와 가중치 계수를 받아 리스크 점수를 계산하기 위한 요청 바디."""
    risk_degree: float  # 위험 발생 정도 (0.0 ~ 1.0)
    weight_coefficient: float # 가중치 계수 (예: 법적 영향력, 시간 민감도 등)

class RiskCalculationResponse(BaseModel):
    """계산된 최종 리스크 점수와 경고 레벨을 반환."""
    risk_score: float
    alert_level: str  # 'Low', 'Medium', 'High'
    is_premium_required: bool # 이 기능을 사용하려면 프리미엄 구독이 필요한가?

router = APIRouter(prefix="/v1/funnel", tags=["RiskGauge"])

@router.post("/calculate_risk")
async def calculate_risk(request: RiskCalculationRequest):
    """
    [핵심 로직] 리스크 점수를 계산하고 접근 권한 여부를 판단하는 엔드포인트.
    Formula: Score = Weight * Degree
    """
    # --- 2. [Placeholder] 구독 티어 확인 및 게이트키핑 구현 지점 ---
    user_tier = Depends(get_subscription_tier) # 실제로는 헤더/토큰에서 가져와야 함

    if user_tier == "Basic" and request.weight_coefficient > 0.5:
        # 가중치가 높으면 기본 플랜으로는 접근 불가 처리 (Funnel 유도 장치)
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="고위험 분석은 프리미엄 구독자에게만 제공됩니다. 더 안전한 보호막을 확인하세요."
        )

    # --- 3. 리스크 점수 계산 및 경고 레벨 산정 ---
    risk_score = request.weight_coefficient * request.risk_degree
    
    if risk_score >= 75:
        alert_level = "High"
        is_premium_required = True # High Risk는 무조건 프리미엄 필요하게 설정
    elif risk_score >= 40:
        alert_level = "Medium"
        is_premium_required = False # Medium Risk는 기본으로 제공 가능하게 설정 (맛보기)
    else:
        alert_level = "Low"
        is_premium_required = False

    return {
        "risk_score": round(risk_score, 2),
        "alert_level": alert_level,
        "is_premium_required": is_premium_required
    }


# --- [Placeholder] 의존성 함수: 구독 티어 검증 (실제 구현 필요) ---
def get_subscription_tier():
    """
    사용자의 인증 토큰을 바탕으로 구독 등급을 반환합니다.
    (Basic, Premium, Enterprise 중 하나여야 함)
    현재는 테스트를 위해 Basic으로 가정하고 Mocking 합니다.
    [근거: CEO 지시] 3단계 구독 모델에 따른 접근 권한 차이 포함
    """
    # 실제로는 DB/Redis에서 JWT 토큰을 검증해야 함.
    return "Basic" # ★★★ 이 부분이 API 연동의 핵심입니다.