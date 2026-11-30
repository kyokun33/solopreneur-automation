# 📜 E2E 결제 흐름 테스트 시나리오 목록 (V2.0)

**목표:** 법적/기술적 실패 경로를 모두 커버하여 '법률 기반 사전 예방적 리스크 방어 솔루션'의 안정성을 증명한다.

## I. 필수 전처리 단계 검증 (Pre-Transaction Gates)
| ID | 시나리오 유형 | 테스트 목표 | 예상 결과 | 검증 코드 위치 |
| :---: | :--- | :--- | :--- | :--- |
| **T01** | 법적 동의 부재 (Legal Gate) | 사용자가 Disclaimer Gate를 통과하지 못했을 때, PG 호출 자체가 차단되는가? | `FAILURE` - Legal Error Message 반환. PG API는 Mocking되어야 함. | `test_legal_disclaimer_gate_failure` |
| **T02** | Critical Loss 발생 | 결제 금액이 높고(예: $497), 시스템 내부 로직에서 '위험 플래그'가 감지된 경우, PG 호출 전에 차단되는가? | `FAILURE` - Critical Loss Message 반환. PG API Mocking되어야 함. | `test_critical_loss_flagging` |
| **T03** | 트랜잭션 ID 고유성 | 결제 시도 횟수와 관계없이, 모든 요청에 대한 UUID가 유일하게 생성되는가? | 성공 (UUID 무결성) | *[Unit Test] `uuid.uuid4()` 검증* |

## II. 핵심 결제 흐름 및 실패 처리 (Core Transaction Flow & Failure)
| ID | 시나리오 유형 | 테스트 목표 | 예상 결과 | 검증 코드 위치 |
| :---: | :--- | :--- | :--- | :--- |
| **T04** | 성공적인 표준 결제 | 모든 조건(동의, 리스크 없음)이 완벽할 때. | `SUCCESS` - PG Success Message 반환. | `test_successful_transaction_flow` |
| **T05** | 외부 PG 실패 (잔액 부족) | 법적 동의는 했으나, 실제 은행/PG 시스템에서 오류가 발생했을 경우. | `FAILURE` - Gateway Error Code 포함 메시지 반환. | `test_payment_gateway_failure` |
| **T06** | 네트워크 Timeout 시뮬레이션 | PG API 호출 중 타임아웃이 발생하는 경우(네트워크 단절). | `FAILURE` - 명확한 'Timeout' 에러 처리 및 재시도 로직 유도. (재진입 방지) | *[Integration Test] Mocking 필요* |
| **T07** | 데이터 타입 예외 | 금액(`amount`)이 음수나 비정규 형식일 때, 시스템이 강제적으로 검증하는가? | `EXCEPTION` - Input Validation Error. 트랜잭션 시작 전 차단. | *[Unit Test] Type Hint 및 Guard Clause* |

## III. 엣지 케이스 (Edge Cases)
| ID | 시나리오 유형 | 테스트 목표 | 예상 결과 | 검증 코드 위치 |
| :---: | :--- | :--- | :--- | :--- |
| **T08** | 제로 금액 결제 | $0.00$을 결제하는 경우, 비즈니스 로직상 허용되는가? (만약 가능하다면 성공) | `SUCCESS` 또는 `FAILURE` - 정책 기반 결정 필요. | `test_zero_amount_handling` |

[근거: sessions/2026-11-30T18-12/designer.m, docs\contracts\API_Integration_Contract_v1.0.md, 개인 목표]