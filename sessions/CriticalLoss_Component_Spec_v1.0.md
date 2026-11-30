# 🚨 [FINAL DESIGN SPEC] Critical Loss State Component v1.0: Anti-Loss Funnel Core Spec Sheet

**문서 목적:** 고고플랙스의 핵심 전환 유도 컴포넌트인 'Critical Loss' 상태를 정의합니다. 이 컴포넌트는 사용자에게 정량화된 재정적/시간적 손실을 극대화하여 공포감(Fear)을 주입하고, 즉각적인 Mini-Commitment (진단 보고서 구매)로 유도하는 것을 최우선 목표로 합니다.
**버전:** 1.0 (개발팀 QA 및 통합 테스트용 최종 기준점)
**대상 컴포넌트:** `CriticalLossDisplayWidget`

---

## 🔴 섹션 1: 디자인 시스템 및 비주얼 명세 (Visual Spec)

### 1. 컬러 토큰 정의 (Color Tokens)
| 요소 | 용도 | HEX Code | 역할 및 강도 | 근거 |
| :--- | :--- | :--- | :--- | :--- |
| `color-primary-text` | 일반 본문, 설명 | `#1D1D1F` | Deep Charcoal. 높은 가독성 유지. | Self-RAG - Apple Style |
| `color-secondary-bg` | 섹션 분리 배경 | `#F5F5F7` | 은은한 회색으로 여백 확보. | Self-RAG - Apple Style |
| **`color-loss-critical`** | **최대 손실 경고** | **`#CC3333`** | **핵심 공포 유도 색상.** 모든 위기 메시지, 수치에 사용. 시각적 긴급성 최고조. | Self-RAG - Loss Accent |
| `color-warning-accent` | 주의/전환점 경고 | `#FF9500` | 주황 계열. Critical 이전 단계의 경고. | [추측] (단계적 공포 유도) |
| `color-success-primary` | 솔루션/해결책 | `#0066CC` | Tech Blue. 신뢰와 해결책 제시. CTA 버튼에 사용. | Self-RAG - Primary Accent |

### 2. 타이포그래피 및 레이아웃 (Typography & Layout)
*   **폰트:** Inter 또는 Pretendard (San-serif, 가독성 최우선).
*   **H1 (Critical Loss):** `color-loss-critical` 사용. 가장 크고 비비드한 폰트로 작성하며, **글리치(Glitch) 효과**를 적용하여 불안정성을 시각화합니다.
*   **Loss Counter 값:** `color-loss-critical`로 강조되며, 숫자 자체에 미세한 **펄스(Pulse)** 애니메이션을 주어 살아있는 경고처럼 느껴지게 합니다.

### 3. 핵심 비주얼 효과 (Visual Effects - MUST HAVE)
| 효과 | 구현 기술 | 적용 위치 | 목표/목적 | 근거 |
| :--- | :--- | :--- | :--- | :--- |
| **Glitch Effect** | CSS Filter / Pseudo-element manipulation | `H1` 및 주요 경고 배너 배경. | 데이터가 깨지고 오류가 난 듯한 시각적 혼란을 주어 '시스템의 위험'을 암시합니다. | [지난 의사결정 로그] (공포감 극대화) |
| **Pulse Effect** | CSS Animation (`@keyframes`) | `Loss Counter` 숫자 부분. | 손실 규모가 주기적으로 깜빡이며, 사용자의 시선과 불안감을 지속적으로 유지하게 합니다. | Anti-Loss Funnel 논리 |
| **Red Overlay/Filter** | Background Image Mask / CSS Filter | 컴포넌트 전체 배경 (최대 위기 단계). | 페이지의 전반적인 톤을 빨간 경고 구역으로 만들어 몰입도를 높입니다. | Critical Loss 상태 정의 |

---

## 📉 섹션 2: 데이터 및 로직 명세 (Data & Logic Spec)

### 1. 컴포넌트 토큰 정의 (API/JSON Schema)
모든 데이터는 아래 구조를 따르는 JSON 객체로 API 응답되어야 합니다.

```json
{
  "state": "CRITICAL_LOSS", // [ENUM: SAFE, WARNING, CRITICAL]
  "lossData": {
    "timeLossHours": 25,         // 사용자가 놓친 시간 (Number)
    "ratePerHourValue": 55.00,   // 시간당 가치 ($/Hour) (Number)
    "riskCostEstimate": 1500.00,  // 리스크 비용 추정액 (Number) - 이 값이 가장 변동성이 커야 함
    "totalLossAmount": 1775.00   // 계산값: (timeLossHours * ratePerHourValue) + riskCostEstimate
  },
  "messageTokens": {
    "headline": "🚨 경고! 귀하의 리스크 노출도는 임계점을 초과했습니다.", // Glitch 적용될 텍스트
    "subHeadline": "현재 손실 점수: $1,775.00 (시간 기반 + 법률 리스크)",
    "ctaText": "손실 방지 및 즉시 진단 계획 수립하기" // 이득 기반의 구체적 행동 유도
  },
  "uiFlags": {
    "shouldGlitch": true,
    "isPulseActive": true,
    "showDisclaimerGate": true // 법적 동의 게이트 필수 노출 여부
  }
}
```

### 2. 상태 전이 로직 (State Machine Flow)
| State | Loss Score Range | Visual Treatment | UX Goal | Action Triggered |
| :--- | :--- | :--- | :--- | :--- |
| **SAFE** | $0 - \$1,000$ | `color-primary-text`, 일반 배경. | 신뢰 형성, 문제 인식 시작. | 다음 단계 (WARNING)로 진행하도록 유도. |
| **WARNING** | $\$1,000 - \$3,500$ | `color-warning-accent` 강조. 펄스 효과 도입. 경고 배너 노출. | 위험 인지, 불안감 상승. | *'손실 Breakdown'* 섹션을 통해 수치 투명성 확보 (Self-RAG). |
| **CRITICAL** | **$>\$3,500$ 또는 임계점 도달 시** | **`color-loss-critical` 전면 적용.** Glitch/Pulse 효과 최대화. 레이아웃 압축 및 긴급 메시지만 노출. | **패닉 유도(Panic Inducement).** 즉각적인 행동 강제. | **CTA 버튼의 클릭을 최우선 목표로 설정하고 모든 자원을 집중.** |

---

## 🛠️ 섹션 3: 컴포넌트별 구현 지침 (Component Implementation Guide)

### 1. `LossCounter` 컴포넌트
*   **Props:** `totalAmount` (Number), `timeLossHours` (Number), `riskCostEstimate` (Number).
*   **디자인 요구사항:** 숫자 단위가 **실시간으로 변동하는 듯한(Pulse)** 애니메이션을 적용해야 합니다. 단순히 숫자를 보여주는 것이 아니라, '이 수치는 끊임없이 늘어나고 있다'는 불안감을 조성합니다.
*   **구현 상세:** `Total Loss = (Hours Lost * Rate) + Risk Cost` 공식의 구조를 시각적으로 분리하여 표시하는 **Loss Breakdown Chart**가 필수입니다.

### 2. `WarningBanner` 컴포넌트
*   **Props:** `isActive` (Boolean), `message` (String).
*   **디자인 요구사항:** 이 배너는 페이지 상단과 핵심 CTA 위에 두 번 노출되어야 합니다. 배경에 미세한 **VHS 테이프 노이즈(Noise)** 효과를 추가하여 '시스템 오류' 같은 느낌을 부여합니다.
*   **카피라이팅 (Writer Input):** 반드시 "⚠️ 지금 당장 조치를 취하지 않으면, 귀하의 잠재적 손실은 $X$ 이상 증가할 수 있습니다."와 같이 **미래 시점의 위협**을 언급해야 합니다.

### 3. `PrimaryCTA` 컴포넌트
*   **Props:** `buttonText`, `targetUrl`.
*   **디자인 요구사항:** 버튼 자체는 가장 크고, 배경은 대비가 강한 Pure White 또는 Apple Blue를 사용합니다. 그러나 **호버(Hover) 시점에 잠깐 Glitch 효과와 함께 경고 메시지 (`$49 보고서로 손실 막기`)가 플래시** 되어야 합니다.
*   **최종 문구:** "손실 방지 및 즉시 진단 계획 수립하기"를 고정합니다.

---