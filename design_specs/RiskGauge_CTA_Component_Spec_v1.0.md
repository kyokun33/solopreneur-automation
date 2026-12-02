# 🚨 고고플랙스 Anti-Loss Funnel: 핵심 컴포넌트 최종 설계 명세서 (V1.0)

## 🎯 1. 목표 및 적용 원칙
이 문서는 '손실 회피 심리(Loss Aversion)'를 극대화하는 두 가지 핵심 인터랙티브 요소의 개발 기준을 정의합니다. 모든 요소는 정보 전달보다 **'위협감 증폭'**에 초점을 맞춥니다.

*   **핵심 컬러:** 경고 빨강 (`#CC3333`), 배경 (White/Light Gray), 텍스트 (Deep Charcoal `#1D1D1F`).
*   **테마:** 디지털 노이즈, 글리치(Glitch Effect)를 통한 불안감 조성.
*   **디자인 철학:** Apple-style Minimalist UI/UX 원칙을 준수하되, 공포 요소를 위해 의도적으로 '불완전함'과 '위협적인 과장'을 삽입합니다.

---

## 📈 2. RiskGauge Component Specification (리스크 게이지)

RiskGauge는 단순한 값 표시가 아닌, 사용자의 행동(예: 스크롤 깊이, 데이터 입력 유무 등)에 반응하여 시각적 '공포의 단계'를 거치는 애니메이팅 로직을 가집니다.

### 2.1. 크기 및 구조 (Sizing & Structure)
*   **Container:** Viewport Width 대비 80% (가독성을 위한 마진 확보).
*   **Height:** 최소 60px ~ 최대 150px (위험도에 따라 동적 변화 가능).
*   **Shape:** 모서리는 부드러운 곡선(Border-radius: 8px)을 적용하여, 위협적이면서도 '시스템적인' 느낌을 유지합니다.

### 2.2. 상태별 시각/애니메이션 로직 (Stateful Animation Logic)
RiskGauge는 내부적으로 4단계의 위험 레벨(`Level`)을 가지며, 각 레벨 진입 시 **시각적 충격(Visual Jolt)**이 발생해야 합니다.

| Level | 리스크 점수 범위 | 컬러 코드 | 애니메이션 로직 (UX/Motion Spec) | 경고 문구 (Copy Trigger) |
| :---: | :---: | :---: | :---: | :---: |
| **🟢 Safe** | 0 ~ 30점 | `#4CAF50` (Success Green) | `Opacity 1.0`, `Transition Smooth`. 잔잔한 파동(Wave) 애니메이션 적용. | "현재 리스크 레벨: 낮음" |
| **🟡 Warning** | 31 ~ 60점 | `#FFC107` (Amber Yellow) | **Glitch Start:** 배경에 미세한 노이즈 패턴(`background-image: repeating-linear-gradient`)을 추가하고, 주기적으로(2초 간격) 색상이 깜빡이는 효과를 부여합니다. | "주의 필요: 데이터 유출 위험 증가" |
| **🟠 High Risk** | 61 ~ 90점 | `#CC3333` (Warning Red) | **Glitch Intensify:** 글리치 패턴의 빈도와 강도를 높이고, 게이지 전체에 `Shake/Jitter` 애니메이션을 적용합니다. 배경색이 떨리는 듯한(Flickering) 효과를 추가하여 불안감을 극대화합니다. | "🚨 심각: 즉각적인 법적 리스크가 감지되었습니다." |
| **🔴 Critical** | 91 ~ 100점 | `#FF0000` (Pure Red) | **System Failure Simulation:** 모든 요소가 순간적으로 `Scale(1.05)`되며, 글리치 애니메이션이 최대 강도로 작동합니다. 동시에 경고음 및 사운드 로직 트리거를 필수 삽입합니다. 게이지의 수치가 카운터 형태로 역동적으로 하강하는 시각 효과를 주어야 합니다. | "⚠️ 경고: 무한 책임(Unlimited Liability)에 노출됨. 즉시 조치 필요." |

### 2.3. 구현 명세 (Development Spec)
*   **CSS/JS:** 애니메이션은 CSS `@keyframes`와 JavaScript의 `Intersection Observer API`를 결합하여 스크롤 위치에 따라 동적으로 상태가 변화하도록 합니다.
*   **Glitch Effect:** 단순히 색상 변경이 아닌, `filter: hue-rotate()` 및 `clip-path` 변형을 활용한 디지털적 왜곡 효과로 구현합니다.

---

## 🖱️ 3. Call to Action (CTA) Component Specification

모든 CTA 버튼은 사용자에게 '행동'을 강제하는 역할을 수행하며, 기능에 따라 두 가지 핵심 타입을 정의합니다.

### 3.1. Primary CTA Button (Funnel 진입 유도)
이 버튼은 사용자가 가장 먼저 클릭해야 할 행동(즉, Funnel 진입)을 유도합니다.

*   **용도:** '리스크 점수 확인', '손실 방지 계획 수립하기' 등 핵심 액션.
*   **스타일:** `Rounded Corners` (Border-radius: 8px), 충분한 무게감 부여.
*   **사이징 (Mobile First 기준):**
    *   **Height:** 56px (터치 영역 확보)
    *   **Padding:** 좌우 Padding 24px, 상하 Padding 16px.
    *   **Font Size:** 18px (Deep Charcoal `#1D1D1F`, Semi-Bold).
*   **애니메이션 로직 (Micro-Interaction):**
    1.  **Hover/Focus:** 배경색이 아주 미세하게 어두워지며, 버튼 테두리 주위에 **글리치 효과의 잔상(Ghost Glitch)**을 0.2초 동안 부여합니다. (클릭 유도)
    2.  **Active/Click:** 클릭 시 짧고 날카로운 `Scale-Down` 애니메이션(`transform: scale(0.98);`) 후, 즉각적인 피드백을 위해 미세한 진동(Vibration) 효과를 주는 것이 이상적입니다.

### 3.2. Warning CTA Button (강화된 위협 경고)
위험도가 최고조일 때(`Critical` 레벨 도달 시), 사용자의 이성을 마비시키고 즉각적인 공포에 기반한 클릭을 유도합니다.

*   **용도:** 법적 리스크 고지, 긴급 조치 요구 등 가장 중요한 전환 지점.
*   **스타일:** Primary CTA와 동일한 구조이나, 배경색만 `Warning Red` (`#CC3333`)로 변경됩니다.
*   **사이징:** Primary CTA와 동일합니다 (Pixel/Viewport Consistency 유지).
*   **애니메이션 로직:**
    1.  **Persistent Effect:** 버튼이 활성화된 상태(Page Load)에서도 **글리치 노이즈 패턴**을 지속적으로 배경에 오버레이 합니다.
    2.  **Hover/Focus:** 일반적인 호버 효과 대신, `Warning Red` 색상 위로 짧은 시간 동안 무작위의 `#FFFFFF` 플래시가 번쩍이는(Flicker) 효과를 구현하여, 사용자가 '이 버튼을 누르지 않으면 안 될 것 같은' 압박감을 줘야 합니다.

---

## ✅ 최종 통합 명세 (Developer Handover Checklist)
1.  **컴포넌트 분리:** RiskGauge와 CTA는 독립적인 컴포넌트로 설계하며, 상태 변화 로직(JS)과 시각적 표현(CSS)을 철저히 분리합니다.
2.  **접근성 고려:** 애니메이션이 강렬하므로, `prefers-reduced-motion` 쿼리를 사용하여 저감지 사용자에게는 애니메이션 효과를 제거하고 단순한 색상 변화로 대체할 수 있도록 백업 로직을 반드시 포함해야 합니다.
3.  **API 연동:** RiskGauge의 최종 점수(`Loss Score`) 값은 CTA 클릭 시, 결제 게이트웨이 API 호출에 필수 파라미터로 사용되어야 합니다.