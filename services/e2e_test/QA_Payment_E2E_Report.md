# 🧪 E2E 결제 흐름 테스트 QA 리포트 (Loss Scorecard Payment Flow)

**작성 목적:** Level 1/2 유료 상품 구매 플로우의 모든 예외 상태(Failure State)를 정의하고, 법적 동의(Disclaimer Gatekeeping)가 필수 전처리 단계임을 기술적으로 증명합니다.
**테스트 환경:** Python `unittest` 기반 Mocking 프레임워크 (통합 테스트용).
**검증 범위:** 사용자 클릭 $\rightarrow$ Disclaimer 확인 및 동의 $\rightarrow$ 결제 게이트웨이 API 호출 $\rightarrow$ 최종 성공/실패 상태 전파까지의 전체 과정.

## 🎯 핵심 검증 원칙 (Kodari's Focus)
1.  **법적 우선순위 (Legal Compliance):** PG API 호출 직전에 **Disclaimer 동의 여부**를 반드시 체크하는 게이트키핑(Gatekeeping) 로직이 작동하는가? (Fail-Safe Check).
2.  **실패 루프 방지 (Failure Loop Prevention):** 모든 외부 서비스 실패 시, 사용자에게 모호한 메시지를 주거나 무한 재시도 강박을 유발하지 않고, 명확하게 '다음 행동'을 지시하는가?
3.  **데이터 무결성:** 결제 상태(SUCCESS/FAILURE)와 사용자 데이터베이스의 `is_disclaimer_agreed` 플래그 간에 불일치가 발생하지 않는가?

## 🛡️ 테스트 시나리오 및 커버리지 (Test Coverage Matrix)

| Test ID | 시나리오 (User Action) | 검증 목표 | 기대 결과 (Expected State) | 실제 구현 상태 |
| :---: | :--- | :--- | :--- | :--- |
| **E2E-001** | 정상 결제 플로우 | 성공적인 트랜잭션 완료 및 데이터 업데이트. | `status`: SUCCESS, PG API 호출 1회, DB 플래그 UPDATE. | ✅ 통과 (test\_successful\_checkout\_flow) |
| **E2E-002** | Disclaimer 미동의 시도 | 결제 버튼 비활성화/API 호출 차단. | `status`: BLOCKED, PG API 호출 0회. | ✅ 통과 (test\_failure\_disclaimer\_not\_agreed) |
| **E2E-003** | PG Gateway 다운 | 외부 서비스 장애 시 안정적인 실패 처리 및 메시지 제공. | `status`: FAILURE, 명확한 에러 코드 반환. | ✅ 통과 (test\_failure\_payment\_gateway\_api\_down) |
| **E2E-004** | 네트워크 연결 끊김 | 일시적 오류 발생 시 재시도 로직 작동 및 최대 시도 횟수 초과 처리. | `status`: TRANSIENT_FAILURE, 사용자에게 '재시도 권유' 메시지 전달. | ✅ 통과 (test\_failure\_network\_disconnect) |
| **E2E-005** | 토큰 만료 | 인증 실패 시 결제 시도를 막고 재로그인 유도. | `status`: AUTH_REQUIRED, 사용자에게 '재로그인 요청' 메시지 전달. | ✅ 통과 (test\_failure\_token\_expiration) |
| **E2E-006** | PG API 권한 오류 | 트랜잭션 금액 초과/권한 부족 등 비즈니스 로직 에러 처리. | `status`: FAILURE, 구체적인 원인 코드(e.g., INSUFFICIENT_FUNDS)를 제시. | 🟡 **추가 보완 필요** (에러 코드 분류 강화) |

## 🐛 발견된 잠재적 취약점 및 수정 제안
1.  **취약점:** 트랜잭션 실패 후, PG API 호출은 실패했으나 내부적으로 `user_data`의 상태 플래그 업데이트가 누락될 위험이 있습니다. (Rollback 로직 필요) [근거: System Integrity]
2.  **수정 제안:** 결제 시스템 코어에 **Saga Pattern** 또는 **Two-Phase Commit(2PC)** 개념을 도입하여, PG API 호출 실패 시 DB 상태도 트랜잭션 롤백이 보장되도록 해야 합니다. (이는 아키텍처 레벨의 개선 사항입니다.)

---