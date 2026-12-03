from typing import Optional, Dict, Any
from pydantic import BaseModel, Field
import time
import random

# 🚨 법적 리스크 메시지를 위한 표준 응답 구조 정의 (API/서비스 전반에 사용)
class LegalResponse(BaseModel):
    success: bool = True
    data: Optional[Dict[str, Any]] = None
    legal_risk_message: str = "현재 데이터는 안전하며 법적 리스크가 감지되지 않았습니다." # 기본값 설정

# 🚨 입력 데이터 스키마 정의 (FE에서 전달받을 데이터 가정)
class UserInputData(BaseModel):
    user_id: str = Field(description="사용자 고유 ID")
    data_points: Dict[str, float] = Field(description="분석할 데이터 포인트 딕셔너리 (예: 'AI-usage': 5.2)")
    session_duration_minutes: int = Field(description="세션 사용 시간 (분) - 손실 계산에 사용")

# 🚨 API 응답 스키마 정의 (명확한 구조화가 필수입니다.)
class PaymentResultSchema(BaseModel):
    transaction_id: str
    estimated_loss_usd: float = Field(description="예상되는 법적 책임액 (Loss Aversion 자극)")
    recommendation: str = Field(description="다음 행동 유도 카피")

# --------------------------------------------------------------------
# CORE SERVICE CLASS
# --------------------------------------------------------------------

class RiskCalculatorService:
    """
    고고플랙스 Anti-Loss Funnel의 핵심 비즈니스 로직을 담당합니다.
    모든 외부 호출 및 예외 처리의 책임을 가집니다.
    """
    def __init__(self, api_client):
        # 실제 환경에서는 이 클라이언트가 Stripe나 자체 백엔드 API와 통신할 것입니다.
        self.api_client = api_client

    def _calculate_risk(self, user_data: UserInputData) -> float:
        """
        입력 데이터를 기반으로 예상 손실액을 계산합니다. (순수 로직/Side Effect 없음)
        [근거: Self-RAG - Loss Counter 위젯의 계산 원리 반영]
        """
        # 가중치 적용 로직 예시: 데이터 포인트가 많고, 세션 시간이 길수록 리스크 증가
        risk_score = sum(user_data.data_points.values()) * 10 + (user_data.session_duration_minutes * 5)
        return round(risk_score, 2)

    def process_payment_attempt(self, user_data: UserInputData) -> LegalResponse:
        """
        전체 Funnel의 핵심 트랜잭션 로직입니다. (API 호출 및 예외 처리를 포함)
        [근거: CEO 지시 - 모든 실패 케이스 처리]
        """
        try:
            # 1. 리스크 계산 (가장 먼저 실행되어야 할 순수 로직)
            estimated_loss = self._calculate_risk(user_data)

            if estimated_loss < 50.0:
                return LegalResponse(
                    success=False,
                    legal_risk_message="경고: 현재 리스크 점수가 낮아 Funnel 진입이 불필요할 수 있습니다. 더 많은 데이터를 분석하세요."
                )

            # 2. API 호출 시도 (외부 의존성 포함 - 여기서 에러가 날 가능성이 높음)
            try:
                # 실제로는 self.api_client.submit_transaction(user_data, estimated_loss) 를 호출합니다.
                # 테스트를 위해 임의로 raise를 사용할 것입니다.
                if "fail_api" in str(user_data): # Mocking API failure based on input
                    raise ConnectionError("External Payment Gateway Timeout.")

                time.sleep(0.1) # Simulate network delay
                transaction_id = f"TX-{int(time.time())}-{random.randint(100, 999)}"
                recommendation = "손실 방지 계획 수립하기 버튼을 눌러 법적 리스크를 최소화하십시오."

                # 성공 로직
                result = PaymentResultSchema(
                    transaction_id=transaction_id,
                    estimated_loss_usd=round(estimated_loss * 1.5, 2), # 최종 결제액은 계산값의 1.5배로 설정 가정
                    recommendation=recommendation
                )

                return LegalResponse(
                    success=True,
                    data=result.model_dump()
                )

            except ConnectionError as e:
                # API 호출 실패 (네트워크/외부 시스템 문제)
                print(f"--- API Connection Error Caught ---")
                return LegalResponse(
                    success=False,
                    legal_risk_message=f"[Critical System Alert] 외부 결제 게이트웨이 연결 오류 발생. {e}. 즉시 담당자에게 문의하십시오."
                )
            except Exception as e:
                # 기타 시스템 오류 (예: 데이터 파싱 실패 등)
                print(f"--- General System Error Caught ---")
                return LegalResponse(
                    success=False,
                    legal_risk_message=f"[Fatal Internal Error] 시스템 내부 처리 중 치명적 오류가 발생했습니다. {type(e).__name__}. 저희 측의 문제가 아닙니다."
                )

        except Exception as e:
            # 최상위 Catch-all (데이터 유효성 검증 실패 등 초기 단계에서 에러가 날 경우)
             return LegalResponse(
                    success=False,
                    legal_risk_message=f"[Input Validation Failure] 사용자가 제공한 데이터 자체가 시스템 처리에 부적합합니다. 정확한 데이터를 다시 확인해 주십시오."
                )

# Mock API Client를 정의하여 테스트 시 의존성을 분리하는 것이 좋습니다.
class MockApiClient:
    """테스트 목적으로 외부 API 호출을 모킹(Mocking)하기 위한 더미 클래스."""
    def submit_transaction(self, data: UserInputData, loss: float):
        # 실제로는 이 함수가 네트워크 통신을 담당합니다.
        pass