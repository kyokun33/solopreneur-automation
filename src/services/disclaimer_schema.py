from pydantic import BaseModel, Field, validator
from typing import Optional

class DisclaimerCheckRequest(BaseModel):
    """
    E2E Funnel 진입 전 필요한 사용자 컨텍스트를 포함하는 요청 스키마.
    진단 과정의 연속성 유지를 위해 필수 필드를 정의합니다.
    """
    user_id: str = Field(..., description="로그인된 사용자 고유 ID.")
    ip_address: Optional[str] = Field(None, description="접속 IP 주소 (지역 법규 확인용).")
    session_token: str = Field(..., description="현재 세션의 유효성 검증 토큰.")

class DisclaimerCheckResponse(BaseModel):
    """
    게이트 통과 결과를 반환하는 응답 스키마.
    진입 성공 여부와 함께, 필요하다면 추가 정보를 제공합니다.
    """
    is_passed: bool = Field(..., description="Disclaimer Gate를 통과했는지 여부 (True/False).")
    message: str = Field(..., description="통과 또는 실패 사유에 대한 사용자 친화적 메시지.")
    compliance_status: Optional[str] = Field(None, description="최종 컴플라이언스 상태 (e.g., 'PASS', 'FAIL', 'PENDING').")

    @validator('message')
    def check_message_length(cls, v):
        """메시지 길이에 대한 간단한 유효성 검사."""
        if not isinstance(v, str) or len(v.strip()) < 10:
            raise ValueError("Message must be a descriptive string.")