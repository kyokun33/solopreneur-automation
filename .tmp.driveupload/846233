from pydantic import BaseModel, Field, validator
from typing import Literal

# --- Input Schema: POST /api/v1/funnel/calculate_risk ---
class RiskInput(BaseModel):
    """
    Funnel 리스크 계산에 필요한 사용자 입력 데이터 구조 (기술적 계약서)
    """
    user_content_text: str = Field(..., description="사용자가 AI 도구에 입력한 원문 텍스트.")
    data_provenance_score: float = Field(..., ge=0.0, le=1.0, description="데이터 출처 증명 점수 (0.0 ~ 1.0). 1.0이 가장 안전함.")
    ai_tool_usage_count: int = Field(..., ge=0, description="AI 도구 사용 빈도 (예: 코딩 세션 수, 자료 요약 요청 횟수).")

# --- Output Schema ---
class RiskOutput(BaseModel):
    """
    계산된 리스크 점수와 레벨을 반환하는 구조.
    """
    risk_score: float = Field(..., ge=0.0, le=100.0, description="최종 계산된 정량적 리스크 점수 (0~100).")
    alert_level: Literal['Low', 'Medium', 'High'] = Field(..., description="위험 레벨 분류.")
    risk_description: str = Field(..., description="현재 위험 레벨에 대한 사용자 친화적인 설명.")

# --- Helper Functions (Mock) ---
def calculate_mock_score(input_data: RiskInput) -> float:
    """
    [주의] 실제 구현에서는 복잡한 ML/규제 로직이 들어갑니다. 여기는 프로토타입을 위한 더미 함수입니다.
    핵심 변수들의 가중치를 조합하여 점수를 산출합니다.
    """
    # 1. 내용 기반 위험도 (텍스트가 길거나 민감 키워드가 많으면 증가)
    content_risk = len(input_data.user_content_text) / 200.0 * 30 # 최대 30점
    
    # 2. 출처 불분명 위험도 (Provenance 점수가 낮을수록 리스크 증가, 가중치 40%)
    provenance_risk = (1.0 - input_data.data_provenance_score) * 40 # 최대 40점

    # 3. 사용 빈도 및 과부하 위험도 (사용량이 많을수록 리스크 증가, 가중치 20%)
    usage_risk = min(input_data.ai_tool_usage_count / 5.0, 1.0) * 20 # 최대 20점

    total_score = content_risk + provenance_risk + usage_risk
    return round(min(max(total_score, 0.0), 100.0), 2)

@validator('user_content_text', pre=True)
def validate_text_length(cls, v):
    if not isinstance(v, str):
        raise ValueError("User content must be a string.")
    return v.strip()

validators = {
    "RiskInput": [validate_text_length],
}