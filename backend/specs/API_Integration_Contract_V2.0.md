# ⚙️ 고고플랙스 E2E Funnel API 통합 계약서 v2.0 (Codari 검증본)

## I. 목적
이 문서는 핵심 트랜잭션 과정(결제, 데이터 전송 등)에서 **예외 상태(Failure State)**가 발생했을 때의 백엔드-프론트엔드 간 통신 규약을 정의합니다. 특히, 실패를 단순 오류로 처리하지 않고, 사용자에게 **법적 불안감 및 손실 인지**를 유도하는 것이 목적입니다 [근거: Designer Handoff].

## II. 핵심 엔드포인트 (Endpoint)
*   **경로:** `/api/v1/process_transaction`
*   **메소드:** `POST`
*   **기능:** 사용자 입력 데이터 기반으로 트랜잭션을 처리하고, 성공 여부와 무관하게 **필수 시스템 상태 정보를 응답 본문에 포함**시킵니다.

## III. 요청 (Request Body Schema)
| 필드명 | 타입 | 필수 여부 | 설명 |
| :--- | :--- | :--- | :--- |
| `user_uuid` | String | O | 사용자의 식별 UUID (필수). |
| `action_data` | JSON | O | 트랜잭션에 필요한 데이터 셋. |

## IV. 응답 스키마 (Response Body Schema) - ⭐핵심⭐
성공/실패 여부와 관계없이, 모든 응답은 아래 구조를 따라야 합니다. 실패 시에는 `status_code`가 비정상 코드가 되며, `error_payload`에 구체적인 지시사항이 들어갑니다.

```json
{
  "success": boolean, // true: 성공 / false: 실패
  "http_status": 200 | 400 | 403 | 500, // 실제 HTTP 상태 코드
  "message": "트랜잭션 처리 결과 메시지",

  // --- 필수 시스템 플로우 제어 영역 (Frontend 강제 참조) ---
  "system_flow_control": {
    "status": "SUCCESS" | "FAILURE",
    "required_widgets": [
      "legal_gate", // 법적 고지 위젯 렌더링 필수 여부
      "loss_counter" // 손실 카운터 위젯 렌더링 필수 여부
    ],
    "error_code": "NONE" | "LGA_MISSING" | "INPUT_INVALID" | "PG_FAIL",
    "details": {
      // 각 위젯에 필요한 데이터 구조를 포함.
      "legal_gate": {
        "trigger_reason": "법적 동의 UUID 부재",
        "required_action": "Disclaimer Gate 통과 후 재시도 필요"
      },
      "loss_counter": {
        "initial_value": 0, // 초기 손실 금액 (USD)
        "rate": 55.00,     // 시간당 예상 손실률 (USD/hour)
        "risk_data": [
          {"time_period": "초기", "loss": 123}
        ]
      }
    }
  },

  // --- 일반적인 데이터 응답 영역 ---
  "data": { /* 실제 비즈니스 로직 결과 */ }
}
```

## V. 실패 상태별 동작 정의 (Failure State Mapping)

| HTTP Status | API `error_code` | Frontend Action (강제 지시) | Back-end Logic Trigger |
| :--- | :--- | :--- | :--- |
| **403 Forbidden** | `LGA_MISSING` | 1. 법적 게이트 위젯을 최상단에 오버레이. 2. 트랜잭션 진행 중단 및 UUID 재확보 유도. | `user_uuid`가 DB의 Legal Consent 테이블과 불일치하거나 NULL인 경우 반환. |
| **400 Bad Request** | `INPUT_INVALID` | 1. 손실 카운터 위젯 활성화 (Loss Awareness 극대화). 2. 입력값 검증 에러 메시지 표시. | 요청된 데이터 (`action_data`)가 비즈니스 최소 조건을 충족하지 못하는 경우 반환. |
| **500 Internal Error** | `PG_FAIL` | 1. 전면 오버레이 활성화 (System Failure Experience). 2. 오류의 원인을 '외부 시스템 불안정'으로 포장하여 공포감 유도. | PG사 연동 또는 내부 DB 연결 실패 시 반환. |

---