from typing import Optional, Tuple
import uuid

# 전역 상수 정의 (Self-RAG의 원칙을 지키기 위해 상수로 관리)
MIN_VALID_UUID_LENGTH = 36 # UUID v4 기준 길이 가정
DEFAULT_FAILURE_REASON = "법적 동의 UUID 미확인 또는 유효하지 않음."

class LegalGateError(Exception):
    """Legal Gate 통과 실패 시 발생하는 커스텀 예외. 비즈니스 인사이트 포함."""
    def __init__(self, message: str, failure_reason: str, funnel_stage: str, pain_point: str = None, recommended_product_id: Optional[str] = None):
        super().__init__(message)
        self.failure_reason = failure_reason # 기술적 실패 원인 (예: UUID 미확인)
        self.funnel_stage = funnel_stage     # 어느 단계에서 발생했는지
        self.pain_point = pain_point       # 비즈니스 관점의 문제점 (예: 법적 근거 불완전성)
        self.recommended_product_id = recommended_product_id # 추천 판매 상품 ID
    """Legal Gate 통과 실패 시 발생하는 커스텀 예외."""
    def __init__(self, message: str, failure_reason: str, funnel_stage: str):
        super().__init__(message)
        self.failure_reason = failure_reason
        self.funnel_stage = funnel_stage

def is_uuid_valid(uuid_str: Optional[str]) -> bool:
    """UUID 형식의 유효성을 검사합니다."""
    if not uuid_str:
        return False
    try:
        # UUID 객체로 변환 시도 (가장 확실한 검증)
        uuid.UUID(uuid_str)
        return True
    except ValueError:
        return False

def validate_legal_consent(
    user_id: str, 
    provided_uuid: Optional[str], 
    funnel_stage: str = "INITIAL_CHECK"
) -> Tuple[bool, str]:
    """
    주어진 사용자 ID와 UUID를 바탕으로 법적 동의 유효성을 검증합니다.

    Args:
        user_id (str): 현재 사용자의 식별자.
        provided_uuid (Optional[str]): 클라이언트가 제공한 법적 동의 UUID.
        funnel_stage (str): 현재 트랜잭션이 진행 중인 Funnel 단계.

    Returns:
        Tuple[bool, str]: (유효성 여부, 성공 시 메시지)
    """
    # 1. 필수 값 체크
    if not user_id or not provided_uuid:
        raise LegalGateError(
            message="법적 동의 정보가 누락되었습니다.",
            failure_reason=DEFAULT_FAILURE_REASON,
            funnel_stage=f"STAGE_{funnel_stage}_MISSING_DATA"
        )

    # 2. UUID 형식 검증
    if not is_uuid_valid(provided_uuid):
        raise LegalGateError(
            message="제공된 법적 동의 UUID의 형식이 올바르지 않습니다.",
            failure_reason=DEFAULT_FAILURE_REASON,
            funnel_stage=f"STAGE_{funnel_stage}_INVALID_UUID_FORMAT"
        )

    # 3. DB Mock Check (실제로는 DB에서 유효성 및 만료 여부 체크 필요)
    # 이 로직은 실제 고고플랙스 백엔드 환경에 맞게 수정해야 합니다.
    if provided_uuid == "00000000-0000-4000-8000-000000000000": # Mock 실패 UUID 예시
        raise LegalGateError(
            message="해당 법적 동의는 만료되었거나 유효하지 않습니다.",
            failure_reason=f"UUID:{provided_uuid}_EXPIRED",
            funnel_stage=f"STAGE_{funnel_stage}_INVALID_STATUS"
        )

    # 4. 성공 케이스
    return True, f"법적 동의 UUID '{provided_uuid}'가 유효합니다. 트랜잭션을 진행할 수 있습니다."