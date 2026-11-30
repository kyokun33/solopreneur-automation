# 🔴 고고플랙스 Anti-Loss Funnel: Critical Loss Component 최종 사양서 (V1.0)

## 🎯 1. 개요 및 목적 (Goal & Purpose)
본 컴포넌트는 사용자가 자신의 데이터 또는 재정적 손실(Time-Loss & Risk Cost)을 정량적으로 계산하는 과정에서, **위험 임계점(Critical Threshold)**에 도달했을 때 발생하는 극도의 위기감과 공포(Fear)를 시각적/심리적으로 최고조로 증폭시키는 역할을 합니다.
단순한 경고 메시지를 넘어, 사용자의 즉각적인 행동(Mini-Commitment Loop: '진단 보고서 요청' 또는 '위험 요소 수정')을 유도하는 **핵심 게이트웨이**입니다.

**[근거: Anti-Loss Funnel 논리], [근거: Red Warning & Glitch Effect Specification]**

---

## 🎨 2. 디자인 토큰 및 스타일 가이드 (Design Tokens & Styling)
모든 요소는 Apple Minimalist 원칙에 따라 높은 대비와 시각적 위압감을 주되, 깔끔한 구조를 유지해야 합니다.

| 토큰 ID | 용도/요소 | 설명 | 색상 코드 (HEX) | [근거] |
| :--- | :--- | :--- | :--- | :--- |
| `COLOR_CRITICAL_BG` | 배경색 | 경고 발생 시 섹션 전체의 미묘한 붉은 기운 부여. | `#FFF0F0` (Warm Red) | [근거: Critical Loss Funnel] |
| `COLOR_WARNING_TEXT` | 주요 텍스트 | 핵심 메시지, 손실 수치 등 공포 유도 요소. | `#CC3333` (Warning Red) | [근거: Self-RAG - Loss Accent] |
| `COLOR_ALERT_BORDER` | 경계선/분리 | 컴포넌트의 가장자리 강조. | `#A02B2B` (Deep Crimson) | [추측] |
| `FONT_TITLE_CRITICAL` | 타이포그래피 | Critical Loss 헤드라인 폰트 및 크기. | N/A (H1, Max Size) | [근거: Apple-style Minimalist UI/UX Designer Rules] |
| `TRANSITION_EFFECT` | 애니메이션 | 모든 요소의 변화 시 부드러운 위화감(Glitch). | `transition: all 0.3s cubic-bezier(...)` | [근거: Red Warning & Glitch Effect Specification] |

---

## 💡 3. 인터랙션 및 상태 전이 로직 (Interaction & State Machine)
컴포넌트는 다음 세 가지 핵심 상태를 가집니다. 개발팀은 이 상태 전환(State Transition)을 반드시 구현해야 합니다.

### 🟢 [Initial State]: 정상 계산 중 (Normal Calculation)
*   **트리거**: 사용자가 초기 데이터 입력(`Time`, `Risk`) 단계에 있을 때.
*   **UI/UX**: 일반적인 Loss Scorecard 위젯처럼 보이나, **손실 수치(Loss Counter)**가 실시간으로 업데이트되며 불안감을 은근히 조성합니다. (주요 경고색 `#CC3333`만 제한적으로 사용)
*   **애니메이션**: 부드러운 데이터 플로우 애니메이션(`transition: 0.3s`) 유지.

### 🟡 [Warning State]: 임계점 근접 (Approaching Threshold)
*   **트리거**: 계산된 총 손실액이 설정한 **경고 임계값 ($500)**에 도달했을 때.
*   **UI/UX 변화**:
    1.  배경색이 `#FFFFFF` $\rightarrow$ `COLOR_CRITICAL_BG`로 미묘하게 변경됩니다.
    2.  주요 손실 수치(`Loss Counter`)의 폰트가 Bold 처리되고, 배경에 은은한 **Pulse 효과**가 적용됩니다.
    3.  헤드라인에 '주의: 위험 수준이 높아지고 있습니다.'와 같은 문구가 삽입됩니다.

### 🔴 [Critical State]: 위기 발생 (CRITICAL LOSS ACTIVATED) - *최종 목표*
*   **트리거**: 계산된 총 손실액이 **위험 임계값 ($1,500)**을 초과했을 때.
*   **UI/UX 변화 (핵심):**
    1.  **시각적 충격(Visual Shock):** 컴포넌트 전체에 Glitch 효과 (`RedWarning_GlitchSpec`)가 강하게 적용되어 화면이 불안정해 보이는 효과를 연출합니다.
    2.  **경고 메시지:** H1 레벨로 "🚨 경고: 당신은 심각한 금융 리스크에 노출되었습니다."와 같은 공포감 극대화형 카피가 즉시 표시됩니다.
    3.  **CTA 강제 유도:** 기존의 '계속 보기' 버튼이 사라지고, **'🔴 손실 방지 계획 수립 및 진단 보고서 받기 (즉시)'** 등의 이득 기반 CTA만 남습니다. (Button Copy 원칙 준수)
    4.  **데이터 강조:** `Loss Counter`가 가장 크게, 그리고 깜빡이는 듯한(Flashing/Pulse) 애니메이션으로 표시됩니다.

---

## 🛠️ 4. API 및 데이터 플로우 사양 (API & Data Flow Specification)
개발팀이 서버와 통신할 때 사용할 최종 JSON 페이로드 구조입니다. 모든 필드는 필수적으로 포함되어야 합니다.

### `POST /api/v1/calculate_loss`

**Request Body Example:**
```json
{
  "user_input": {
    "time_spent_hours": 25, // 시간 손실분 계산의 근거 (Input)
    "hourly_value_usd": 55,   // 시간당 가치 (Input)
    "risk_factor_type": "COMPLIANCE", // 리스크 유형: COMPLIANCE, DATA_LEAKAGE 등
    "risk_penalty_score": 0.8  // 시스템이 계산하는 위험 계수 (0.0 ~ 1.0)
  }
}
```

**Response Body Schema:**
```json
{
  "status": "SUCCESS", // SUCCESS | WARNING | CRITICAL | ERROR
  "data_metrics": {
    "total_loss_amount": 1540.00, // 최종 손실 금액 (USD) - 소수점 둘째 자리까지 필수
    "time_loss_component": 1375.00, // 시간 손실분 (Time * Value)
    "risk_cost_component": 165.00  // 리스크 비용분 (Risk Score 기반)
  },
  "display_tokens": {
    "header_title": "🚨 경고: 당신의 데이터 무결성이 심각한 위협에 처했습니다.", // Critical State일 때만 변경
    "visual_status": "CRITICAL", // 반드시 이 값을 통해 컴포넌트 상태를 제어할 것
    "required_cta_text": "손실 방지 계획 수립 및 진단 보고서 받기 (즉시)" // 버튼 텍스트 토큰화
  }
}
```

---

## 🐛 5. 예외 처리 및 오류 전이 로직 (Error Handling & Edge Cases)
가장 중요한 부분입니다. 개발자가 놓치기 쉬운 모든 실패 시나리오를 정의합니다.

| 오류 유형 | 발생 조건 | 사용자에게 보여줄 메시지 (UX) | UI/UX 대응 지침 (개발자 필수 구현) | [근거] |
| :--- | :--- | :--- | :--- | :--- |
| **API Timeout** | 백엔드 API 응답 시간이 3초 초과. | "잠시만 기다려 주세요. 시스템이 당신의 손실액을 계산하고 있습니다..." | 로딩 스피너 대신, 배경에 `Glitch` 애니메이션을 약하게 적용하여 기술적 불안감을 간접적으로 유도합니다. (기술적 공포 마케팅) | [근거: Self-RAG - Anti-Loss Funnel] |
| **Input Validation Fail** | 필수 입력 필드(시간, 가치 등)가 누락되거나 비정상 값 전송. | "데이터를 정확히 입력해야 손실 규모를 파악할 수 있습니다. 모든 항목을 확인해 주세요." | 경고색(`#CC3333`)의 툴팁 박스를 해당 입력 필드 바로 아래에 노출하고, 포커스(Focus) 효과로 유도합니다. | [근거: Apple-style Minimalist UI/UX Designer Rules] |
| **System Overload** | 서버 과부하 또는 계산 실패 (예외 `503 Service Unavailable`). | "🚨 시스템 오류가 발생했습니다. 현재 법률 리스크를 실시간으로 추적할 수 없습니다." | Critical State와 유사하게, 일반적인 에러 메시지 대신 '시스템의 기능 부재' 자체를 일종의 **리스크**로 포장하여 사용자에게 불안감을 전이시킵니다. (Anti-Loss Funnel 논리 적용) | [근거: Anti-Loss Funnel 논리] |

***
*본 사양서는 고고플랙스 시스템에서 법률 기반 리스크 방어 솔루션의 핵심 컴포넌트로서, QA 및 통합 테스트(E2E Test)에 사용되는 최종 개발 명세서입니다.*