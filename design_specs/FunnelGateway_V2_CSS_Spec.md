# ⚠️ Funnel Gateway V2.0: 애니메이션 및 인터랙티브 스펙 (Technical Spec)

## 🎯 개요
본 문서는 고고플랙스의 핵심 전환 유도 장치인 'Disclaimer Gate'를 포함하는 Funnel Gateway 컴포넌트의 모든 상태 변화(State Change)에 따른 UI/UX와 개발 구현을 위한 기술적 명세(CSS/JS 스펙)를 정의합니다.

**[핵심 목표]**: 사용자가 콘텐츠 진입 전, 심리적 위기감과 법적 경고 메시지를 극대화하여 **의도적인 동의(Active Consent)** 과정을 거치게 만듭니다.
**[지정 색상]**: 위험 강조색 (Loss Accent): `#CC3333`

---

## ⚙️ I. 공통 구조 및 오버레이 스펙 (Base Layer)

### 1. Overlay Structure
*   **DOM Element:** `<div class="funnel-gateway-overlay"></div>`
*   **기본 스타일**: 화면 전체를 덮는 고대비, 낮은 투명도의 배경 처리로 사용자의 주의를 분산시키지 않으면서도 '뭔가 막혀있다'는 느낌을 부여합니다.
    *   `position: fixed; top: 0; left: 0; width: 100%; height: 100%;`
    *   `z-index: 9999; pointer-events: all;` (상호작용 가능하게 유지)
    *   `background-color: rgba(255, 255, 255, 0.9);` (Primary White 기반)
    *   `transition: opacity 0.3s ease-in-out;`

### 2. 기본 진입 애니메이션 (Initial Fade-In)
사용자가 Funnel Gateway에 도달하는 순간의 경험입니다.
*   **트리거**: 컴포넌트가 DOM에 로드되는 시점 (`onLoad`).
*   **액션**: Opacity를 0에서 1로 부드럽게 증가시킵니다.
    *   `opacity: 0;` (초기) $\rightarrow$ `opacity: 1;` (Transition)
    *   `transition: opacity 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);` (EaseInOut 곡선 적용)

---

## 🔥 II. 핵심 컴포넌트: 위험 경고 필터 (Warning Filter - Micro Animation)

이 스펙은 Funnel Gateway가 **'법적 리스크 점검'** 또는 **'⚠️ Critical Warning'** 메시지를 표시할 때 사용됩니다. 시각적 공황 상태(Visual Panic State)를 유도하는 것이 목적입니다.

### 1. 경고 필터 활성화 (Activation Trigger: JS)
*   **트리거**: `funnel-gateway-overlay`가 `.warning-active` 클래스를 받음과 동시에, 핵심 Warning Text가 DOM에 삽입되는 순간.
*   **CSS/JS 스펙:**
    1.  **Initial State:** `<div class="warning-filter"></div>` (Width 0%, Opacity 0)
    2.  **Transition Effect:** 경고 메시지 주변의 모든 콘텐츠를 가로지르는 **빠르고 강렬한 시각적 왜곡(Chromatic Aberration/Red Flash)**을 적용합니다.
        *   `@keyframes flash-red { 0% { transform: scaleX(0.5); opacity: 0; } 10% { transform: scaleX(1.2); opacity: 0.8; background-color: #CC3333; } 60% { transform: scaleX(1.0); opacity: 0.9; } 100% { transform: scaleX(1.0); opacity: 0; padding: 0;} }`
        *   **클래스 적용:** `.warning-active .warning-filter { animation: flash-red 0.6s ease-out forwards; position: absolute; top: 0; left: -5%; width: 120%; height: 100%; z-index: 10; }`
    *   **효과**: 일반적인 CSS `transition`보다 **애니메이션(animation)**을 사용하여 '찰나의 강렬한 느낌'을 부여합니다.

### 2. 경고 필터 비활성화 (Deactivation Trigger: JS)
*   **트리거**: 사용자가 필수 동의 절차를 완료하고 다음 단계로 넘어가는 순간 (`onConsentSuccess`).
*   **CSS/JS 스펙:**
    1.  `warning-filter` 요소 자체는 즉시 제거되지 않고, **빠르게 수축하며 사라지는 애니메이션(Shrink & Fade)**을 거쳐야 합니다.
    2.  `.funnel-gateway-overlay { transition: transform 0.3s ease-out, opacity 0.3s ease-out; }`
    3.  **액션:** `.warning-active .funnel-gateway-overlay`에서 클래스를 제거하고, 동시에 `transform: scale(1.1)`을 적용하여 살짝 튀어나왔다가 다시 원래 위치로 돌아가는 듯한 **'경고 해제 이탈 효과'**를 부여합니다.
        *   *이 효과는 사용자가 '위험을 극복했다'는 심리적 안도감을 유발하며 다음 단계로의 전환을 부드럽게 만듭니다.*

---

## 💾 III. 상태 변화별 DOM 및 인터랙션 스펙 (State Machine Logic)

Funnel Gateway는 단일 컴포넌트가 아닌, **상태 머신(State Machine)** 기반으로 동작해야 합니다.

| State | 트리거 이벤트 (JS) | UI/UX 명세 | CSS/DOM 변경 효과 (Transition/Animation) |
| :--- | :--- | :--- | :--- |
| **1. Initial Gate** | 페이지 로드 / 진입 시점 | "잠시만요. 중요한 정보를 놓치고 계십니다."라는 문구와 함께, 콘텐츠 위에 불투명한 오버레이가 덮임. | `opacity: 0` $\rightarrow$ `opacity: 1` (Fade-In). 배경에 은은하게 `#CC3333`의 워터마크 패턴(Opacity 5%)을 깔아 위기감 조성. |
| **2. Loss Quantification** | 사용자가 '계속 진행' 버튼 클릭 시 | 손실 계산기(`Loss Counter`)가 전면으로 등장하며, 가장 크고 강렬하게 주목받아야 함. | `transform: scale(0.95)` $\rightarrow$ `transform: scale(1.0)` (Bounce-up). `#CC3333` 색상의 핵심 수치가 카운트 애니메이션과 함께 등장. |
| **3. Disclaimer Check** | Loss Counter 확인 후, 필수 법적 동의 문구 노출 시 | 텍스트가 장황한 '법률 전문 용어'로 구성되어야 하며, 체크박스만 활성화 가능해야 함. (강제성 부여) | `overflow-y: hidden` $\rightarrow$ 스크롤을 강제로 하단으로 이동시켜 긴 문장을 읽게 유도(`scrollIntoView`). 배경은 `#F5F5F7`로 미묘하게 밝아짐(집중 유도). |
| **4. Funnel Bypass/Success** | 모든 동의 완료 및 CTA 클릭 시 | 오버레이가 부드럽게 사라지고, '진행 가능'이라는 긍정적 메시지와 함께 다음 단계 콘텐츠가 나타남. | `opacity: 1` $\rightarrow$ `transform: scale(0.98)` (Gentle Pop-Down). 배경색이 `#FFFFFF`로 돌아오면서 전환 완료를 암시. **(위의 II-2 스펙 적용)** |

---

## 📝 기술 요약 및 개발 참고 사항
*   **CSS 전반:** 모든 애니메이션은 성능 최적화를 위해 `transform` 속성 기반으로 구현되어야 하며, `transition: all 0.3s ease-in-out;`을 기본값으로 사용합니다.
*   **JS 필수 로직:** Funnel Gateway의 상태 전환(State Transition)은 반드시 **Event Listener** 기반으로 처리되어야 합니다. 단순히 CSS 클래스 추가/제거가 아닌, 특정 사용자 행동(클릭, 스크롤 도달 등)에 의해 트리거되는 '상태 변화'로 정의해야 합니다.
*   **테스트 지점:** 이 Funnel Gateway는 E2E 테스트 시나리오의 **최우선 검증 대상**입니다. 모든 상태 변화와 애니메이션은 픽셀 단위의 정밀한 QA를 거쳐야 합니다.