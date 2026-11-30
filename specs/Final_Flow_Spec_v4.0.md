# 📄 고고플랙스 Anti-Loss Funnel: End-to-End 인터랙티브 플로우 명세서 (V4.0)

**[문서 목적]**
본 문서는 '무료 체크리스트 다운로드' 유입 경로에서 $49 Mini-Diagnostic Report$ 결제 완료까지의 사용자 경험(UX)과 시스템 동작 로직을 정의합니다. 모든 인터랙션은 **Anti-Loss Funnel 논리**와 **법적 리스크 강제 고지(Legal Gate)**를 핵심 축으로 작동하며, 개발팀 QA 및 통합 테스트에 사용되는 최종 기준점입니다.

---

## 🎯 플로우 요약 (User Journey Map)
1.  **유입/Awareness:** 무료 체크리스트 다운로드 페이지 (문제 인식 유도).
2.  **Trigger/Pain Point:** 인터랙티브 Loss Scorecard 위젯 실행 (손실 정량화 및 공포 극대화).
3.  **Commitment/Solution:** $49 Mini-Diagnostic Report$ 구매 플로우 진입 (해결책 제시).
4.  **Conversion Gate:** 법적 동의(Disclaimer Gate) 강제 확인 $\rightarrow$ 결제 완료.

---

## ⚙️ Stage 1: 무료 체크리스트 다운로드 & Loss Hook (The Pain Point)

**[화면 목표]** 사용자가 자신의 '데이터 손실'이 매우 크다는 것을 직관적으로 느끼게 합니다.
**[핵심 요소]** Headline, Loss Scorecard 위젯 (초기 상태).

### 1.1. 인터랙션 시퀀스 정의
*   **Initial Load:** 페이지 로드 시, 배경은 `#FFFFFF`로 깨끗하게 유지하되, 헤더 및 H1 타이포그래피는 **Deep Charcoal (`#1D1D1F`)**을 사용합니다.
*   **Widget Initial State (Crucial):** Loss Scorecard 위젯은 `Opacity: 0`, `Transform: translateY(20px)` 상태에서 로드됩니다. 스크롤이 발생하거나, 페이지가 활성화된 후 **`Fade-In Up` 애니메이션**을 적용하여 극적으로 노출됩니다.
*   **Loss Calculation:** 사용자가 체크리스트의 '손실 영역'에 대한 질문에 답변할 때마다 (예: "최근 3개월간 계약서 검토 시간?"), 위젯은 비동기적으로 계산된 값을 즉시 반영하며 **손실 금액(`$`)과 손실 시간을 시각적으로 업데이트**합니다.
    *   *(기술 명세)* 이 과정에서 `loss_breakdown` 섹션(시간 vs 리스크)의 파이 차트 비율 변화가 부드러운 트랜지션(`transition: 0.3s ease-in-out`)을 거쳐 보여야 합니다.

### 1.2. CTA 액션 (Call to Action)
*   **버튼 문구**: **"손실 방지 계획 수립하기 ($49 보고서)"** (이득 기반의 구체적 메시지 사용) [근거: Self-RAG - 버튼 문구]
*   **호버/클릭 효과:** CTA 버튼은 Primary Accent Blue (`#0066CC`)를 유지하며, 마우스 오버 시 **미세한 텐션(Spring Effect)**을 주어 클릭 가능한 요소임을 강조합니다.

---

## 🚨 Stage 2: Mini-Diagnostic Report 구매 플로우 진입 (The Legal Gate & Escalation)

**[화면 목표]** 사용자의 행동에 법적 책임을 부여하고, 결제 직전까지 위기감을 극대화합니다.
**[핵심 요소]** Disclaimer Gate Component, Loss Scorecard 업데이트.

### 2.1. 플로우 진입 조건 (Gate Trigger)
*   사용자가 Stage 1의 CTA 버튼을 클릭하는 즉시, 페이지는 `$49 Mini-Diagnostic Report$` 전용 랜딩 섹션으로 스크롤되거나 이동합니다.
*   **Critical Transition:** 이 과정에서 화면 중앙에 **"⚠️ 잠깐! 중요 법적 고지 사항 확인이 필요합니다."** 라는 경고 모달 또는 컴포넌트가 강제적으로 오버레이됩니다.

### 2.2. Disclaimer Gate 로직 (The Hard Stop)
*   **기능:** 사용자가 결제 버튼을 누르려고 할 때, **법적 고지(Disclaimer)**에 대한 동의 없이는 다음 단계로 진입할 수 없습니다.
*   **UX 구현:**
    1.  모달/섹션 하단에는 필수 법적 문구 (예: "본 보고서는 참고용이며, 최종 법률 자문이 아닙니다.")가 **딥 그라파이트(`#1D1D1F`)**로 명확하게 노출됩니다. [근거: Self-RAG - Text Color]
    2.  사용자가 동의 체크박스(TOS Acceptance)를 클릭하거나, 스크롤을 하거나, '계속 진행' 버튼을 활성화하기 위해 **마우스 포인터가 이 법적 고지 영역 위로 반드시 지나가야 합니다.** (Scroll/Hover Interruption Logic).
    3.  체크박스 외의 다른 요소(예: 결제 카드 입력 필드)는 체크박스에 동의를 완료할 때까지 `pointer-events: none;` 상태여야 합니다.

### 2.3. Loss Scorecard 업데이트 (Final Scare)
*   법적 고지 확인을 거치면서, 위젯은 **최종 손실액**으로 한 번 더 스파이크합니다.
*   **시각화:** 이 단계에서는 `Warning Red` (`#CC3333`)를 사용하여 '미처리 리스크' 또는 '무지에서 오는 비용'을 극대화하여 보여줍니다.
*   **카피라이팅 강화:** "지금 바로 보고서를 받지 않으면, 당신은 **최소 $[X]원**의 잠재적 손실에 그대로 노출됩니다." 와 같은 공포 유발 문구를 헤드라인으로 추가합니다.

---

## 💳 Stage 3: 결제 트랜잭션 (The Conversion)

**[화면 목표]** 법적 장치를 통과한 사용자에게 '필수적인 행동'이라는 인식을 심어주며 구매를 완료시킵니다.
**[핵심 요소]** Payment Form, 최종 CTA Button.

### 3.1. 결제 인터페이스 디자인 원칙 (Apple Minimalist)
*   **배경/구조:** 모든 입력 필드는 `Light Gray` (`#F5F5F7`) 배경의 카드 형태를 사용하고, 여백을 충분히 확보하여 간결함을 유지합니다. [근거: Self-RAG - Secondary Color]
*   **입력 필드:** 결제 정보(카드 번호 등) 입력 시 발생하는 에러 메시지나 경고 문구는 `Warning Red` (`#CC3333`)를 사용하여 시스템의 **'실패 가능성'**을 암시적으로 연관시킵니다.

### 3.2. 최종 CTA 버튼 (The Conversion Trigger)
*   **버튼 문구:** "✅ $49 Mini-Diagnostic Report$ 즉시 구매 및 손실 방지 계획 수립하기" (이득/행동 유도 명확화). [근거: Self-RAG - Button Copy]
*   **클릭 이벤트 로직:**
    1.  사용자가 버튼을 클릭합니다.
    2.  시스템은 **최종적으로 법적 동의 여부(Stage 2)**를 백엔드 API로 재확인합니다 (Double Check).
    3.  동의가 확인되면, 결제 게이트웨이 연동(`Payment Gateway`) 모달로 전환됩니다.

---

## 🛠️ QA 및 개발자를 위한 최종 검증 항목

*   **[Critical Test]**: Stage 2에서 법적 고지(Disclaimer Gate)에 동의하지 않고 결제 버튼을 누르면, **결제가 시작되지 않으며** "법적 고지를 확인하고 다음 단계로 진행해야 합니다."라는 메시지가 `Warning Red`와 함께 표시되어야 합니다.
*   **[Performance Test]**: 모든 애니메이션 및 트랜지션은 부드러운 속도(0.3s ease-in-out)를 유지하며, 위젯의 업데이트 시 성능 저하가 없어야 합니다. [근거: Self-RAG - 최적화]
*   **[Legal Compliance Check]**: 모든 단계에서 '법적 책임 소재'에 대한 문구는 크기나 위치에 관계없이 항상 명확하고 눈에 띄게 유지되어야 합니다.