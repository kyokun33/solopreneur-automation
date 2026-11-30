from fastapi import FastAPI, HTTPException, Body
from pydantic import BaseModel, Field
from typing import Optional

# --- Core Service Setup ---
app = FastAPI(title="Gatekeeper Funnel API", version="2.0")

# 🛑 Anti-Loss Funnel V2.0의 핵심 데이터 모델 정의
class QuizSubmissionData(BaseModel):
    """사용자가 제출한 모든 리스크 자가 진단 데이터를 수신합니다."""
    user_id: str = Field(..., description="로그인 또는 세션 식별자 (필수)")
    quiz_answers: dict[str, float] = Field(..., description="퀴즈 질문 ID와 답변 점수 맵")
    contact_email: Optional[str] = Field(None, description="선택적 이메일 주소 (리드 확보용)")

class FunnelValidationRequest(BaseModel):
    """API 호출을 통해 전달받는 모든 요청 데이터를 통합합니다."""
    submission_data: QuizSubmissionData
    has_read_disclaimer: bool = Field(..., description="Disclaimer Gate 통과 여부 (필수, True여야 함)")

# --- API Endpoint Definition ---

@app.post("/api/v2/validate_funnel")
async def validate_and_capture_lead(request: FunnelValidationRequest):
    """
    1. 퀴즈 제출 데이터의 유효성을 검사합니다.
    2. 법적 동의(Disclaimer Gate) 여부를 강제 확인합니다.
    3. 모든 게이트를 통과했을 경우, 성공 응답 및 다음 리디렉션 경로를 반환합니다.

    :param request: FunnelValidationRequest 객체
    :return: 성공 시 {status: 'SUCCESS', next_url: '...' }
    """
    print(f"--- [API LOG] Incoming Validation Request from User: {request.submission_data.user_id} ---")

    # 1. Critical Gate Check (Disclaimer Gate) - 가장 먼저 확인해야 할 조건
    if not request.has_read_disclaimer:
        raise HTTPException(status_code=403, detail="ACCESS DENIED: 법적 고지 사항을 읽고 동의하셔야 다음 단계로 진행할 수 있습니다.")

    # 2. Data Integrity Check (Quiz Answers)
    if not request.submission_data.quiz_answers or sum(request.submission_data.quiz_answers.values()) < 10: # 가상의 최소 점수 기준
        raise HTTPException(status_code=400, detail="VALIDATION ERROR: 필수 퀴즈 질문에 답변이 누락되었거나 점수가 너무 낮습니다.")

    # 3. Lead Capture & Processing (가장 중요한 비즈니스 로직)
    try:
        # TODO: 여기에 실제 데이터 저장/처리 로직을 구현합니다.
        # 예: DB에 User ID, Quiz Answers, Timestamp를 기록하고 CRM으로 전송하는 함수 호출
        print(f"✅ [SUCCESS] Lead Captured & Processed for {request.submission_data.user_id}")

    except Exception as e:
        # 데이터베이스나 외부 API 연동 실패 시 예외 처리
        raise HTTPException(status_code=500, detail=f"SYSTEM ERROR: 리드 저장 과정 중 내부 오류 발생 ({str(e)})")


    # 4. Success & Redirection Path
    return {
        "status": "SUCCESS",
        "message": "진단 완료 및 다음 단계로 이동할 준비가 되었습니다.",
        # 이 URL이 최종 유료 상품 페이지 또는 분석 보고서 다운로드 페이지여야 함
        "next_url": "https://gogoflacs.com/anti-loss-report/dashboard" 
    }

# --- Testing Utility (Optional, for local testing) ---
@app.get("/test/status")
def get_service_status():
    return {"status": "Operational", "message": "Funnel Gatekeeper API is running."}