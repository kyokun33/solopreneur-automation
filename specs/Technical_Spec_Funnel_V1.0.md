# ⚙️ 고고플랙스 Anti-Loss Funnel: 기술 명세서 v1.0 (Codari 검증본)

**작성 목적:** Designer가 완성할 인터랙티브 프로토타입이 기술적 오류 없이 구현될 수 있도록, Frontend(FE)와 Backend(BE) 간의 데이터 교환 및 상태 관리 로직을 정의합니다. 이 문서는 모든 개발자가 따를 **기술 계약서**입니다.

---

## 🎯 I. 시스템 개요 및 전제 조건 (Prerequisites)
*   **상품:** Mini-Diagnostic Report ($49)
*   **핵심 원칙:** Loss Aversion Funnel을 극대화하기 위해, 사용자가 '자발적으로' 다음 단계로 나아갈 수 없도록 **시스템적 강제성(Systemic Enforcement)**을 구현합니다.
*   **데이터 표준:** 모든 트랜잭션은 추적이 가능해야 합니다. 따라서 UUID를 필수로 사용하여 이력을 관리합니다.

## 🕰️ II. 핵심 데이터 플로우 및 로직 정의 (Flow Logic)

### A. 전역 상태 및 초기화 (Initialization - $T_0$)
사용자가 Funnel 진입 시점에, 해당 세션에 대한 고유한 추적 ID를 생성하고 이를 클라이언트와 서버 모두가 인지해야 합니다.

1.  **액션:** 페이지 로드 또는 첫 번째 위젯 상호작용 발생.
2.  **로직 (FE):** `transaction_uuid = generateUUID()` 함수 실행.
3.  **전달:** 이 UUID는 모든 API 호출의 Payload에 포함되어야 합니다.

### B. Loss Counter Widget 로직 ($T_{Loss}$)
*   **구현 기술:** JavaScript의 Web Crypto API 또는 `setInterval`을 사용한 애니메이션 카운터 (Self-RAG 근거: 64).
*   **주의사항 (FE):** 이 위젯은 단순한 UI가 아니라, **사용자가 '손실'을 인지하는 시점($T_{Loss}$)을 계산하고 트랜잭션 UUID와 연관시키는 역할**을 합니다.

### C. Legal Gate (법적 고지 게이트) 강제화 플로우 ($T_{Gate}$): [🚨 필수 구현]
이 단계는 구매 버튼 활성화의 **선행 조건(Pre-requisite)**입니다.

1.  **FE 로직:** 사용자가 모든 법적 고지 내용을 스크롤하고, 다음 행동을 하려면 `I agree` 체크박스를 클릭해야만 합니다. (JavaScript Event Listener를 통해 구현).
2.  **상태 관리:** 체크박스 상태(`is_legal_consented: boolean`)가 반드시 메모리에 기록되어야 하며, 이 값이 `false`인 경우 구매 버튼은 **Disabled(비활성화)** 상태여야 합니다.
3.  **백엔드 검증 (BE):** API 호출 시점에 서버는 요청 Payload에서 `is_legal_consented` 필드를 받습니다. 만약 이 값이 누락되었거나 `false`라면, API는 즉시 **HTTP 403 Forbidden** 응답을 반환해야 합니다.

## 💳 III. Mini-Diagnostic Report 구매 플로우 (API Contract)

구매 버튼 클릭은 단순한 HTTP GET이 아닌, 여러 데이터가 패키징되어 전송되는 복합적인 이벤트입니다.

### A. 클라이언트 측 요청 유효성 검사 (Pre-Validation - FE)
사용자가 '보고서 생성' CTA를 누르면, 다음 로직을 순차적으로 수행합니다:
1.  `is_legal_consented`가 `true`인지 확인.
2.  필수 입력 필드(이메일 등)에 값이 채워져 있는지 확인.

### B. 백엔드 API 호출 명세 (Backend Contract - BE)

**1. 엔드포인트:** `/api/v1/purchase/mini-diagnostic` (POST 요청)
**2. 예상 성공 응답:** HTTP 200 OK

**3. 필수 Request Body 구조 (JSON Payload):**
```json
{
  "transaction_uuid": "UUID_GENERATED_AT_T0", // [근거: UUID 추적]
  "user_email": "string",                       // 필수 입력 필드
  "purchase_item_id": "mini-diagnostic-report", // 상수 값
  "payment_gateway_token": "pg_token_from_stripe", // 결제 모듈 토큰
  "is_legal_consented": true,                   // [근거: Legal Gate 강제화]
  "source_funnel_step": "T_Gate",               // Funnel 진입 시점 기록 (예: 'Loss Counter' 등)
  "user_ip_address": "string"                    // 법적 추적을 위해 필수 수집
}
```

**4. 예상 실패 응답 (Error Handling):**
*   **HTTP 403 Forbidden:** `is_legal_consented`가 `false`이거나, 필수 데이터(e-mail)가 누락된 경우. **(반드시 이 메시지를 사용자에게 노출해야 함)**
*   **HTTP 400 Bad Request:** Payload 구조 자체가 잘못되었을 때 (예: JSON 파싱 오류).
*   **HTTP 500 Internal Server Error:** 결제 게이트웨이 연동 실패 등 서버 내부 오류.

---