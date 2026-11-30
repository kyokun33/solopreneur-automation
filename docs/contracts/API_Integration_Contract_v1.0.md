# 📄 고고플랙스 API 통합 테스트 계약서 (Payment Gateway Integration Contract) V1.0
**최종 목적:** 외부 PG사와의 연동을 통해 '법률 기반 사전 예방적 리스크 방어 솔루션'의 결제 프로세스를 기술적으로, 법적으로 완벽하게 검증하고, 모든 실패 시나리오에 대한 책임 소재 및 처리 로직을 명확히 정의한다.

---

## 🎯 1. 계약 개요 (Scope & Goal)
*   **적용 범위:** 클라이언트(웹/모바일) $\rightarrow$ 백엔드 API 게이트웨이 $\rightarrow$ PG사 외부 시스템 연동 전 과정.
*   **핵심 KPI 목표:** 결제 실패율 $0.5\%$ 이하 유지. 모든 트랜잭션은 법적 고지 및 추적이 가능한 UUID를 필수적으로 생성해야 한다. [근거: 지난 의사결정 로그]

## 🛠️ 2. 핵심 시스템 요구사항 정의
### 2.1. Transaction ID (트랜잭션 식별자) 규칙
모든 결제 시도(Attempt)는 고유한 트랜잭션 ID를 할당해야 한다. 이 ID는 법적 분쟁 발생 시 추적이 가능한 **최상위 지표**이다.

| 필드명 | 데이터 타입 | 길이/형식 | 필수 여부 | 생성 주체 | 비고 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `transaction_id` | String | UUID v4 (예: `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxx`) | **필수** | 백엔드 API | 최종 결제 ID. 변경 불가 원칙. |
| `attempt_uuid` | String | UUID v4 | 필수 | 클라이언트/백엔드 | 단일 시도(Attempt)를 추적하는 임시 ID. |
| `source_system` | String | Enum (WEB, MOBILE, API) | 필수 | 백엔드 API | 트래픽 유입 경로 명시. |
| `timestamp` | ISO 8601 | Timestamp | 필수 | 시스템 시간 | 시도 및 처리 완료 시간을 기록. |

### 2.2. 법적 고지 게이트 (Disclaimer Gate Component) 요구사항
법적 책임 분배 방안에 대한 최종 서면 승인(Legal Gate)의 전제 조건으로, 사용자가 결제를 진행하기 전에 반드시 다음 절차를 거쳐야 한다.

1.  **API 호출:** 클라이언트가 `POST /api/v1/disclaimer/validate` 엔드포인트로 요청을 보내야 한다.
2.  **필수 검증:** 해당 컴포넌트는 사용자에게 **법적 고지 사항(Disclaimer)**에 대한 명시적인 동의 체크박스를 강제 표시해야 하며, 이 상태가 `true`일 때만 다음 단계 진행이 가능하다. [근거: sessions/2026-11-30T17-27]
3.  **상태 관리:** 백엔드는 해당 요청을 받은 시점부터 `disclaimer_agreed: true` 플래그를 트랜잭션에 기록해야 한다.

## ⚙️ 3. E2E QA 시나리오 및 실패 처리 로직 (The Critical Path)
모든 결제 흐름은 다음의 성공/실패 경로(Path)별로 완벽하게 테스트되어야 하며, 각 실패 지점에서는 법적 고지 게이트가 작동해야 한다.

### 3.1. 성공 시나리오 (Happy Path)
*   **Flow:** Disclaimer Gate $\rightarrow$ 결제 정보 입력 $\rightarrow$ PG API 호출 $\rightarrow$ 승인 응답 수신 $\rightarrow$ 트랜잭션 ID 생성 및 저장 $\rightarrow$ 사용자에게 최종 영수증 제공.
*   **요구사항:** 모든 단계의 상태는 `SUCCESS`로 기록되며, 추적 가능한 `transaction_id`가 최종 출력되어야 한다.

### 3.2. 실패 시나리오 (Failure Path) - Critical Test Coverage
| Failure Type | 발생 지점 | PG사 응답 코드/상태 | 필수 백엔드 처리 로직 | 사용자 피드백 원칙 |
| :--- | :--- | :--- | :--- | :--- |
| **Payment Decline** | PG API (결제 단계) | `DECLINED` / 특정 오류 코드 | 1. 트랜잭션 ID는 생성하되, 상태를 `FAILED_PG_DEcline`으로 기록. 2. 실패 원인을 명확히 사용자에게 전달하며 재시도 기회를 제공. | "OOO사에서 결제가 거절되었습니다. 카드사에 문의해주세요." (원인 전가) |
| **Timeout / Network Error** | API 게이트웨이 $\rightarrow$ PG | Connection Timeout, 504 Gateway Time-out | 1. 트랜잭션 ID를 생성하고 상태를 `PENDING_TIMEOUT`으로 기록. 2. 재시도 로직(Retry)을 즉시 호출하며 사용자에게 '잠시만 기다려주세요' 고지. | "통신 오류가 발생했습니다. 시스템이 자동으로 연결을 재확인합니다." (시스템 책임 강조) |
| **Backend Error** | 백엔드 API 게이트웨이 | 500 Internal Server Error, DB Write Fail | 1. 트랜잭션 ID를 생성하고 상태를 `FAILED_SYSTEM`으로 기록. 2. 상세 에러 로그(Stack Trace)는 내부 시스템에만 저장. 사용자에게 일반적인 '시스템 오류' 메시지 고지 및 문의 유도. | "죄송합니다. 일시적인 시스템 문제입니다. 관리자에게 문의해주세요." (가드 문구 사용) |

## ✅ 4. 개발/QA 검증 체크리스트
*   [ ] 모든 실패 시나리오에서 **법적 고지(Disclaimer Gate)** 컴포넌트의 동의 여부 기록을 필수로 확인했는가?
*   [ ] 백엔드 로그에 `transaction_id`와 `attempt_uuid`, 그리고 최종 `failure_type`이 모두 명확히 기록되는가?
*   [ ] 모든 에러 처리 로직은 사용자에게 **손실 공포를 유발하지 않으면서 경고**하는 UI/UX 원칙을 준수했는가? [근거: 지난 의사결정 로그]

---
**문서 작성자:** 코다리 (시니어 풀스택 엔지니어)
**작성일:** 2026-11-30T[현재 시간]