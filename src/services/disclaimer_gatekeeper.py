from typing import Optional
from datetime import datetime
# 로컬 테스트를 위해 스키마 파일을 임포트합니다.
from .disclaimer_schema import DisclaimerCheckRequest, DisclaimerCheckResponse

# [💡 코다리 주석: 이 서비스는 비즈니스 로직을 담당하는 순수 함수여야 합니다.]
def check_disclaimer_status(request: DisclaimerCheckRequest) -> DisclaimerCheckResponse:
    """
    Disclaimer Gatekeeper의 핵심 검증 로직.
    사용자 컨텍스트를 받아 법적 동의 여부를 확인하고 진입 가능 여부를 결정합니다.

    Args:
        request: 사용자 ID, IP 주소, 세션 토큰 등을 담은 요청 객체.

    Returns:
        DisclaimerCheckResponse: 최종 게이트 통과 결과를 포함한 응답 객체.
    """
    # 1. 필수 데이터 유효성 검사 (가드)
    if not request.user_id or not request.session_token:
        return DisclaimerCheckResponse(
            is_passed=False, 
            message="사용자 식별 정보 또는 세션 토큰이 누락되었습니다. 다시 로그인해주세요.",
            compliance_status="FAIL_AUTH"
        )

    # 2. (가정) 데이터베이스 조회 로직: 사용자가 이미 동의했는지 확인하는 과정
    # 실제 환경에서는 DB에서 'last_disclaimer_pass_date'와 'is_agreed' 필드를 체크해야 합니다.
    print(f"[{datetime.now().isoformat()}] INFO: Checking compliance for User ID: {request.user_id}...")

    # 3. 비즈니스 로직 검증 (가정)
    # 여기서는 가상의 DB 상태를 시뮬레이션합니다.
    is_synced_data_valid = True # 실제로는 API 호출로 데이터 유효성 체크 필요
    
    if not is_synced_data_valid:
        return DisclaimerCheckResponse(
            is_passed=False, 
            message="시스템에 필요한 최신 법적 정보가 반영되지 않았습니다. 관리자에게 문의해주세요.",
            compliance_status="FAIL_DATA"
        )

    # 4. 최종 게이트 통과 여부 판단 (핵심 로직)
    try:
        # 예시 로직: 세션 토큰이 유효하고, 사용자 ID가 존재하며, 데이터가 유효하면 통과로 간주
        if request.session_token and request.user_id:
            return DisclaimerCheckResponse(
                is_passed=True, 
                message="⚠️ 고고플랙스의 법적 리스크 경고문을 충분히 인지하셨습니다. 진단 모듈에 안전하게 진입할 수 있습니다.",
                compliance_status="PASS"
            )
        else:
             return DisclaimerCheckResponse(
                is_passed=False, 
                message="진행을 위해서는 반드시 모든 법적 고지를 읽고 동의해야 합니다. (Unskippable)",
                compliance_status="FAIL_MANUAL"
            )

    except Exception as e:
        # 예외 발생 시에도 서비스는 다운되지 않도록 처리합니다.
        print(f"ERROR during disclaimer check: {e}")
        return DisclaimerCheckResponse(
            is_passed=False, 
            message="시스템 오류로 게이트를 통과할 수 없습니다. 잠시 후 다시 시도해 주세요.",
            compliance_status="FAIL_SYSTEM"
        )