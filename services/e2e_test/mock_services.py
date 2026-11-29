import time

# ---------------------- [Custom Exceptions] ---------------------- #
class AuthTokenExpiredError(Exception):
    """사용자 인증 토큰 만료 시 발생하는 커스텀 예외."""
    pass


# ---------------------- [Mock Services] ---------------------- #

def get_user_token(user_id: str) -> str:
    """
    [MOCK] 사용자 인증 서비스. 실제로는 JWT 검증 및 토큰 발급을 처리합니다.
    테스트의 목적상, 특정 조건에서 예외를 발생시킵니다.
    """
    # TODO: 실제 환경에서는 DB 조회와 API 호출 로직이 들어갑니다.
    if user_id == "expired":
        raise AuthTokenExpiredError("User token has expired.")
    return f"mock-jwt-{user_id}-{int(time.time())}"


def process_payment(token: str, amount: int) -> dict:
    """
    [MOCK] PG API 호출 시뮬레이션 함수. 
    실제로는 외부 PG (Stripe/PayPal 등)와의 HTTP 통신을 수행합니다.
    테스트 케이스별로 side_effect를 통해 성공/실패를 제어해야 합니다.
    """
    print(f"  [API Call] Payment attempt with token: {token[:10]}... for ${amount}")
    if "GATEWAY_UNAVAILABLE" in str(process_payment.__closure__[0].cell_contents): # Mocking trick to simulate failure type
        return {"status": "FAILED", "error_code": "GATEWAY_UNAVAILABLE", "message": "결제 게이트웨이 점검 중 오류가 발생했습니다."}
    if token is None:
        return {"status": "FAILURE", "error_code": "NO_TOKEN", "message": "유효한 인증 토큰이 없습니다."}

    # 기본 성공 응답 (Mocking Framework에서 재정의됨)
    return {"status": "SUCCESS", "transaction_id": f"TX-{int(time.time())}"}


# ---------------------- [API Wrappers] ---------------------- #
mock_auth_service = MagicMock()
mock_pg_api = MagicMock()

mock_auth_service.get_user_token.side_effect = get_user_token

# process_payment는 module 레벨 함수로 사용되도록 설정
process_payment.__closure__[0].cell_contents = "GATEWAY_UNAVAILABLE" 
mock_pg_api.process_payment = process_payment # 실제 mock 함수 할당