# 고고플랙스 Anti-Loss Funnel API Technical Specification v1.0

## 🎯 개요 및 목적
본 문서는 클라이언트(FE)와 백엔드(BE) 간의 핵심 위험 점수 계산 로직에 대한 기술적 계약서입니다. 이 API는 사용자 행동 데이터를 기반으로 법률/규제 리스크를 계량화하고, Funnel 진입을 강제하는 Red Alert CTA Widget 및 Disclaimer Gate 작동의 근거가 됩니다.

## ⚙️ 엔드포인트 정의
*   **Method:** `POST`
*   **URI:** `/api/v1/funnel/calculate_risk`
*   **사용자 스토리:** 사용자가 웹사이트를 탐색할 때, 시스템은 실시간으로 위험 점수를 계산하고 가장 적절한 다음 단계(Funnel Stage)로 유도해야 한다.

## 💻 요청 스키마 (Request Body Schema)
| 필드명 | 타입 | 필수 여부 | 설명 | 예시 |
| :--- | :--- | :--- | :--- | :--- |
| `session_duration_sec` | Number | ✅ Yes | 콘텐츠에 머문 총 시간 (초). | 320.5 |
| `provenance_check_attempts` | Integer | ✅ Yes | 출처 증명서 검증 시도 횟수. | 15 |
| `high_risk_keyword_count` | Integer | ✅ Yes | 사용자가 조회한 법적/규제 관련 키워드 수. | 8 |
| `cta_click_rate` | Float | ❌ No | Funnel 내 CTA 클릭 시도 비율 (0.0~1.0). | 0.45 |
| `device_context` | String | ✅ Yes | 사용 환경 (`mobile`, `desktop`). | mobile |

## 💡 위험 점수 계산 로직 원칙
1.  **가중치 기반:** 각 입력값은 고정 가중치를 가지며, 이 가중치는 '법적 불안감'을 극대화하는 방향으로 조정되어야 한다.
2.  **차감 항목:** `provenance_check_attempts`는 리스크를 낮추는 방어 행동으로 간주하여 최종 점수에서 차감한다.
3.  **레벨 매핑 (Threshold):**
    *   0-25점: LOW $\rightarrow$ Core Content Zone
    *   26-50점: MEDIUM $\rightarrow$ Warning Zone
    *   51-79점: HIGH $\rightarrow$ Disclaimer Gate Trigger
    *   80-100점: CRITICAL $\rightarrow$ Red Alert Widget Activation

## 📤 응답 스키마 (Response Body Schema)
```json
{
  "success": boolean,
  "risk_score": number, // Float (0.0 ~ 100.0)
  "risk_level": "LOW" | "MEDIUM" | "HIGH" | "CRITICAL",
  "funnel_stage": "CORE_CONTENT" | "WARNING_ZONE" | "DISCLAIMER_GATE" | "CONVERSION_READY",
  "recommended_action": string, // FE에 표시할 CTA 문구
  "alert_trigger": boolean, // Red Alert Widget 강제 노출 여부
  "timestamp": string
}
```

## 🧪 단위 테스트 케이스 목록 (Unit Test Cases)

| ID | 시나리오 | 입력 데이터 (`Input Payload`) | 기대 결과 (`Expected Output`) | 검증 목표 |
| :--- | :--- | :--- | :--- | :--- |
| T-001 | **Happy Path (Low Risk)** | `duration=60, attempts=1, keywords=2, cta_rate=0.1, device="desktop"` | Score < 30점, Level: LOW, Stage: CORE_CONTENT, Alert: false | 기본 작동 및 낮은 불안감 상태 확인 |
| T-002 | **Critical Trigger** | `duration=350, attempts=2, keywords=12, cta_rate=0.8, device="mobile"` | Score > 80점, Level: CRITICAL, Stage: DISCLAIMER_GATE, Alert: true | 공포 마케팅 클라이맥스 및 위젯 강제 활성화 검증 |
| T-003 | **Defense Overload** | `duration=180, attempts=50, keywords=4, cta_rate=0.2, device="desktop"` | Score < 40점 (높은 차감 효과), Stage: CORE_CONTENT 또는 WARNING_ZONE | 방어적 행동(Provenance)의 점수 하락 가중치 검증 |
| T-004 | **Missing Parameter** | `{ "provenance_check_attempts": 10, ... }` (duration 누락) | HTTP Status 400 Bad Request, 명확한 에러 메시지 반환 | 입력값 유효성 및 예외 처리(BE Robustness) 검증 |
| T-005 | **Boundary Check (High $\rightarrow$ Critical)** | `duration=320, attempts=5, keywords=10, cta_rate=0.6, device="mobile"` | Score 79점 (HIGH), Stage: DISCLAIMER_GATE 경계 임박 | 시스템의 상태 천이(State Transition) 로직 정확성 검증 |