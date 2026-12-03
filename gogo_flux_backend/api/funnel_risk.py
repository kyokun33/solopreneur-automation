from fastapi import APIRouter, HTTPException
from ..models.schemas import RiskInput, RiskOutput, calculate_mock_score
from typing import Dict, Any

router = APIRouter()

def determine_alert_level(score: float) -> tuple[str, str]:
    """점수를 기반으로 경고 레벨과 설명을 결정합니다."""
    if score >= 75:
        return 'High', "🚨 즉각적인 조치가 필요합니다. 데이터의 출처가 불분명하거나 민감도가 매우 높습니다."
    elif score >= 40:
        return 'Medium', "⚠️ 주의가 필요합니다. 리스크 요인이 감지되었습니다. 내용을 재검토해 주세요."
    else:
        return 'Low', "✅ 현재까지는 낮은 위험도를 보입니다. 하지만 방심은 금물합니다."

@router.post("/calculate_risk", response_model=RiskOutput)
async def calculate_risk(input_data: RiskInput):
    """
    POST /api/v1/funnel/calculate_risk 엔드포인트 구현.
    입력받은 데이터 조합을 기반으로 리스크 점수와 레벨을 계산합니다.
    """
    try:
        # 1. 핵심 로직 호출 (가짜 데이터 사용)
        score = calculate_mock_score(input_data)

        # 2. 레벨 판별 및 설명 생성
        alert_level, description = determine_alert_level(score)

        # 3. 최종 결과 반환
        return RiskOutput(
            risk_score=score,
            alert_level=alert_level,
            risk_description=description
        )
    except Exception as e:
        print(f"Error during risk calculation: {e}")
        raise HTTPException(status_code=500, detail="리스크 점수 계산에 실패했습니다. 내부 로직을 확인해 주세요.")