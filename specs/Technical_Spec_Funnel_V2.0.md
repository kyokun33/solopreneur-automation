# ⚙️ 고고플랙스 Anti-Loss Funnel: 기술 명세서 v2.0 (Codari 검증본)

## 🚀 개요 및 목표
본 문서는 리스크 점수 계산 엔진의 최종 API 계약을 정의한다. 이 API는 사용자가 제공한 [위험 키워드]와 [사용 패턴 설명]을 기반으로, 법적 책임 가능성(Risk Score)과 이를 화폐 가치로 환산한 '예상 손실 금액'($)을 산출하는 것을 목표로 한다.
**핵심 원칙:** 모든 계산 과정은 투명해야 하며, 사용자가 결과를 *신뢰*하도록 설계되어야 한다. (Transparency & Credibility).

## 🎯 API 엔드포인트 정의
*   **메소드:** `POST`
*   **URI:** `/api/v1/calculate-loss-potential`
*   **기능:** 입력된 리스크 요소를 기반으로 사용자별 잠재적 손실액을 계산하고, 이를 종합적인 위험 점수로 반환한다.

## 📥 요청 바디 (Request Body Schema)
| 필드명 | 타입 | 필수 여부 | 설명 | 예시 데이터 |
| :--- | :--- | :--- | :--- | :--- |
| `user_context` | Object | **필수** | 사용자의 기본 정보 및 콘텐츠 메타데이터. (예: 업종, 활동 빈도) | `{ "industry": "AI-Marketing", "activity_score": 0.8 }` |
| `trigger_keyword` | String | **필수** | 사용자가 현재 고민하는 핵심 '규제 키워드'. | `"딥페이크 출처 추적 책임 (Provenance)"` |
| `usage_pattern_details` | String | **필수** | 리스크가 발생한 구체적인 상황 설명. (사용자 입력) | `"마케팅 콘텐츠 제작 시 AI 이미지 생성기를 사용함."` |
| `legal_jurisdiction` | String | 선택 | 사건이 발생하는 법적 관할지. (계산 로직에 영향을 줌) | `"South Korea"` |

## 📤 응답 바디 (Success Response Schema - HTTP 200 OK)
```json
{
  "success": true,
  "calculation_id": "uuid-v4",
  "risk_score": {
    "value": 85,          // 정수형 (0~100). 높은 숫자가 높은 위험을 의미.
    "scale_definition": "높은 수치는 즉각적인 전문가 검토가 필요함을 시사합니다."
  },
  "financial_impact": {
    "estimated_loss_usd": 25000, // 핵심 결과값: 예상 손실 금액 (USD). 소수점 이하 자릿수는 0으로 처리.
    "currency": "USD",
    "disclaimer_link": "/legal/liability-disclaimer" // 법적 책임 회피 문구 링크 필수 포함
  },
  "breakdown": [
    {
      "factor": "Keyword Impact (Provenance)",
      "weight": 0.4,   // 해당 키워드가 전체 위험에 기여하는 가중치 비율
      "loss_contribution_usd": 15000 // 이 키워드만으로 계산된 손실액
    },
    {
      "factor": "Pattern Risk (AI Usage)",
      "weight": 0.3,
      "loss_contribution_usd": 7000
    }
  ],
  "actionable_recommendation": {
    "priority": "High",
    "suggested_product": "Professional Audit Package", // Funnel의 다음 CTA로 연결할 제품명
    "link": "/purchase/professional-audit"
  }
}
```

## ⚙️ 백엔드 핵심 로직 상세 명세 (Backend Logic Specification)

### 1. 리스크 점수 계산 (`risk_score`):
*   **기반:** `trigger_keyword`의 **법적 심각도 가중치 ($\text{W}_k$)** + `usage_pattern_details`의 **실현 가능성 가중치 ($\text{W}_p$)** $\times$ `user_context`의 **노출 빈도 계수 ($\text{C}_e$)**.
*   **공식 (Simplified):** $\text{Score} = \min(100, \sum (\text{Weight}_{i} \times \text{Input\_Factor}_{i}))$
*   **처리:** 가중치 테이블(`KEYWORD_WEIGHTS`, `PATTERN_WEIGHTS`)을 통해 정량적으로 산출하며, 100점을 초과할 수 없다.

### 2. 손실 금액 계산 (`estimated_loss_usd`):
*   **기반:** $\text{Loss} = \text{Score} / 100 \times (\text{Base Loss Rate}) \times \text{Time\_Factor}$.
*   **베이스 로직 (V2.0 적용):**
    1.  **최소 손실 기준 (Min Loss Base):** `trigger_keyword`에 따라 최소 법적 책임액을 설정한다. (예: 딥페이크 $\to$ $5,000).
    2.  **시간 가속도 반영:** 현재까지의 리스크 누적 시간($\text{T}_{current}$)과 예측되는 피해 지속 기간($\text{T}_{future}$)을 곱하여 기하급수적으로 증가하는 손실액을 계산한다. (이 부분은 가장 민감하며, 법무팀 검토가 필수.)
    3.  **최종 금액:** $\text{Loss} = \max(\text{Min Loss Base}, (\text{Score}/100) \times 55 \text{USD/hr} \times \text{Time\_Factor})$.

## ⚠️ 에러 처리 및 가드 로직 (Error Handling & Guards)
| 발생 상황 | HTTP Code | 응답 메시지 예시 | 시스템 동작 (Backend Action) |
| :--- | :--- | :--- | :--- |
| **입력값 누락** | 400 Bad Request | "핵심 키워드와 사용 패턴 설명이 모두 필요합니다. 계산을 위한 정보를 제공해 주세요." | `trigger_keyword` 또는 `usage_pattern_details`가 비어있으면 즉시 요청 거부. |
| **계산 로직 오류** | 500 Internal Error | "시스템 백엔드에서 리스크 점수 산출 중 예기치 않은 오류가 발생했습니다. 잠시 후 다시 시도해 주세요." | `breakdown` 배열의 데이터 무결성을 검사하고, 실패 원인을 로그로 기록 (Crash-proof). |
| **법적 모호성** | 422 Unprocessable Entity | "제공된 정보만으로는 법적 책임 소재를 확정하기 어렵습니다. 추가적인 전문 자료가 필요합니다." | 리스크 점수 대신 '전문가 상담'으로 즉시 유도하는 CTA만 반환 (직접적인 계산 실패). |