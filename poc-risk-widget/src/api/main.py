from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import uvicorn

app = FastAPI()

# API Input Schema: 클라이언트가 전송할 리스크 점수 데이터 정의 (0~100)
class RiskInput(BaseModel):
    score: int

# API Output Schema: 클라이언트에게 반환될 구조화된 결과물 정의
class WidgetOutput(BaseModel):
    status_emoji: str  # ✅, ⚠️, 🔴 등 상태 이모지
    risk_level: str    # Safe, Warning, Critical
    headline_copy: str # 헤드라인 카피
    cta_button_text: str # CTA 버튼 문구
    loss_breakdown_data: dict # 손실 상세 분석용 가짜 데이터 (PoC 목적)

@app.post("/api/risk-score", response_model=WidgetOutput)
async def get_risk_status(input_data: RiskInput):
    """
    API 호출 시점의 리스크 점수를 받아, Designer Spec에 정의된 3단계 로직을 거쳐 상태를 반환합니다.
    PoC 환경이므로 실제 DB나 복잡한 계산 없이 Mocking됩니다.
    """
    score = input_data.score

    if not (0 <= score <= 100):
        raise HTTPException(status_code=400, detail="Score must be between 0 and 100.")

    # --- Designer Spec v4.0 로직 반영 Mocking ---
    if score <= 35: # Safe State (Green)
        return WidgetOutput(
            status_emoji="✅",
            risk_level="Safe",
            headline_copy=f"현재 리스크는 {score}점으로 낮은 수준입니다.",
            cta_button_text="추가 분석 보고서 받기",
            loss_breakdown_data={"time": 0, "liability": score * 0.1} # 가짜 데이터
        )
    elif 36 <= score <= 75: # Warning State (Yellow/Orange)
        return WidgetOutput(
            status_emoji="⚠️",
            risk_level="Warning",
            headline_copy=f"주의가 필요합니다. 리스크 점수 {score}점은 방심하기에는 위험합니다.",
            cta_button_text="리스크 게이지 즉시 확인",
            loss_breakdown_data={"time": score * 0.3, "liability": score * 0.5} # 가짜 데이터
        )
    else: # Critical State (Red)
        return WidgetOutput(
            status_emoji="🔴",
            risk_level="Critical",
            headline_copy=f"🚨 경고! 법적 리스크 점수 {score}점은 비즈니스 중단 위기 수준입니다. 즉시 조치 필요!",
            cta_button_text="비용 회피 플랜 설계 받기 (지금)",
            loss_breakdown_data={"time": score * 0.7, "liability": score} # 가짜 데이터
        )

# 로컬 테스트를 위한 기본 루트 경로
@app.get("/")
async def root():
    return {"message": "Mock API Running for Risk Widget PoC"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)