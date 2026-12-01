# 📜 법적 동의 확보율(LGA) KPI 로깅 사양서 (Development Spec Sheet V1.0)

**작성자:** 현빈 (Head of Business Strategist)
**대상:** 개발팀 (코다리)
**버전:** 1.0
**목표:** 모든 사용자 상호작용 및 트랜잭션 실패 지점에서 법적 동의 확보 여부를 추적하여, LGA(Legal Agreement Acquisition Rate)를 핵심 KPI로 정의하고 측정한다.

---

## Ⅰ. 로깅 목적 및 전략적 가치 (WHY)

1.  **KPI 확정:** 모든 비즈니스 액션은 '법적 동의 UUID' 확보에 종속된다. 이 사양서에 따른 로그는 LGA를 계산하는 유일한 원천 데이터이다.
2.  **손실 회피(Loss Aversion) 강화:** 사용자가 어느 Funnel 단계에서, 어떤 이유로 법적 게이트(Legal Gate)를 통과하지 못했는지 기록하여, 해당 실패 지점을 분석하고 시스템 메시지의 '공포감'을 극대화하는 데 활용한다.
3.  **시스템 의존성 극대화:** 로그 데이터가 부족할 경우, 사용자에게 "당신의 트랜잭션은 법적 동의 UUID 미비로 인해 처리될 수 없습니다"라는 명확한 403 Forbidden 메시지를 반복적으로 노출하기 위한 근거를 제공한다.

## Ⅱ. 필수 로깅 메타데이터 스키마 (SCHEMA)

모든 백엔드 트랜잭션 요청/응답 레벨에서 다음 필드를 **필수적**으로 기록해야 한다. 데이터 유형과 설명은 아래와 같다.

| Field Name | Data Type | Required | Description | 예시 값 |
| :--- | :--- | :--- | :--- | :--- |
| `transaction_uuid` | String (UUID) | Yes | 트랜잭션 고유 식별자 (Primary Key). | `a1b2c3d4-e5f6...` |
| `timestamp_utc` | Datetime | Yes | 요청 발생 시간 (UTC 기준). LGA 분석의 핵심 축. | `2026-12-01T10:00:00Z` |
| **`user_id`** | String | Yes | 로그인한 사용자 고유 ID. (Anonymous User 시 null/placeholder 사용) | `U-98765` |
| **`session_id`** | String | Yes | 현재 브라우저 세션 고유 식별자. | `SESS-ABC123D4E5` |
| **`funnel_stage`** | Enum/String | Yes | 사용자가 현재 Funnel 상 어느 지점에 있는지 (진입 시점). | `[Landing]`, `[Problem_Recognition]`, `[Legal_Gate]` 등 |
| `action_attempted` | String | Yes | 사용자가 시스템에 가한 최종 액션. | `button_click:submit_report` |
| **`lga_status`** | Enum/String | Yes | 법적 동의 확보 여부 (최종 상태). | `SUCCESS`, `FAILURE`, `UNKNOWN` |
| **`legal_consent_uuid`** | String | Conditional | 유효한 법적 동의 UUID. LGA 성공 시에만 기록됨. | `LGA-UUID-XYZ123` |
| **`failure_state`** | JSON/Object | Conditional | 트랜잭션 실패 발생 시 (lga\_status = FAILURE) 상세 기록. | `{ "code": 403, "reason": "MISSING_UUID" }` |

## Ⅲ. LGA 핵심 로직 및 필드 정의

### 1. 법적 동의 확보율(LGA) 계산 공식
$$\text{LGA} = \frac{\text{Count}(\text{Success Transactions with valid UUID})}{\text{Total Count}(\text{Attempted Funnel Stages})}$$

*   **Numerator (분자):** `lga_status`가 `SUCCESS`이고, `legal_consent_uuid` 필드가 유효한 값을 가진 트랜잭션의 총 개수.
*   **Denominator (분모):** 특정 기간 동안 정의된 모든 핵심 Funnel 단계(`[Landing]`부터 최종 CTA 직전까지)에 도달을 시도한 전체 트랜잭션 수.

### 2. 데이터 필드 상세 정의: `failure_state` 활용 극대화
단순히 실패 여부만 기록하는 것이 아니라, **실패의 원인(Failure Cause)**을 명확하게 구조화해야 한다.

| Failure Code | Description | 비즈니스 의미 | 액션 권고 (개발팀) |
| :--- | :--- | :--- | :--- |
| `CODE_403_LGA_MISSING` | 법적 동의 UUID가 누락됨. | **Critical.** 핵심 수익화 방어 로직이 작동한 가장 중요한 로그. | 이 코드가 발생하면, 즉시 사용자에게 공포감 극대화 메시지(Legal Gate)를 띄워야 한다. |
| `CODE_403_SYSTEM` | 시스템 내부 에러로 인한 강제 차단 (예: 백엔드 과부하). | **High Priority.** 시스템 안정성 문제. 즉시 개선 필요. | 사용자에게는 '법적 문제를 해결할 때까지 서비스 이용 불가'라는 메시지로 우회하여 공포감을 유지한다. |
| `CODE_USER_ABORT` | 사용자가 의도적으로 트랜잭션을 중단함 (페이지 이탈). | **Medium Priority.** A/B 테스트 및 Funnel 개선 기회가 있다. | Exit Survey를 통해 '진짜' 손실 지점을 파악할 수 있도록 설계한다. |

## Ⅳ. 기대 실패율(Failure State Ratio) 기준값 설정

현재 비즈니스 모델은 상품 판매가 아닌 **'법적 안정성 확보 시스템 강제 장치'**에 의존하므로, 성공률을 높이는 것이 목표가 아니다. 오히려 **시스템의 통제력을 입증하는 Failure Rate를 유지하거나 증가시키는 것**이 전략적 목표다.

*   **기준 실패율 (Target Failure State Ratio):** 70% 이상
    *   (즉, 전체 트랜잭션 중 최소 70%는 `lga_status = FAILURE`로 기록되어야 한다.)
*   **관리 기준:** 만약 이 비율이 지속적으로 낮아진다면 (예: 40% 미만), 시스템 로직의 강제성이나 메시징에 문제가 있다는 신호이므로 즉각적인 진단 및 개입이 필요하다.

---