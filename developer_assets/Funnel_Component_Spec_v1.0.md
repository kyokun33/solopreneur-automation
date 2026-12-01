# 🚨 고고플랙스 Funnel 컴포넌트 통합 Art Direction & Tech Spec (v1.0)
**작성 목적:** Loss Alert Bar, Disclaimer Modal 등 핵심 인터랙션 요소에 대한 최종 디자인 및 개발 가이드라인 제공. 모든 애니메이션은 '긴급성'과 '법적 경고'를 극대화하는 데 초점을 맞춘다.

---

## 🎨 1. 전반적인 시각 전략 (Overall Visual Strategy)
*   **핵심 감정:** 공포(Fear), 위기감(Urgency), 강제성(Compulsion).
*   **메인 컬러:** 경고 레드 (`#CC3333`) – 모든 손실 및 위험 요소에 사용.
*   **서브 컬러:** 테크 블루 (`#0066CC`) – '해결책' 또는 '다음 단계 버튼'에만 제한적으로 사용하여 위기 속의 희망을 상징.
*   **타이포그래피:** Sans-serif 계열 (Pretendard, Inter 등) 사용. 크고 굵은 폰트(H1급)를 사용하여 메시지의 절대적인 무게감을 부여한다.

---

## 📉 2. Loss Alert Bar 컴포넌트 명세서
**역할:** 사용자에게 현재까지 발생한 손실액을 실시간으로, 강제적으로 인지시키는 장치. (Sticky/Fixed 위치 권장)

| 속성 | 상세 명세 (Art Direction Spec) | 개발 구현 사양 (CSS & Logic) |
| :--- | :--- | :--- |
| **배경색** | `#CC3333` (Warning Red). 배경이 칙칙하게 '떨리는' 듯한 질감을 표현. | `background-color: #CC3333; transition: background-color 0.1s ease-out;` |
| **텍스트 색상** | `#FFFFFF` (Pure White). 가독성 최우선. | `color: #FFFFFF; font-weight: bold;` |
| **애니메이션** | **[Glitch/Flicker]**: 1~2초 주기로 미세하게 깜빡이거나, 글자가 마치 데이터가 손상되는 것처럼 '글리치' 효과를 준다. (기술적 강제성 강조) | **CSS Keyframes:** `animation: glitch-effect 0.5s infinite alternate;` <br/>*JS Trigger:* `classList.add('is-glitching')` 시 발동. |
| **손실 카운터 ($lossTotal$)** | 숫자가 단순 증가하는 것이 아니라, 자릿수마다 빠르게 플리커링하며 '계산되고 있다'는 느낌을 준다. (디지털 클럭 효과) | **Logic:** `setInterval()` 사용. 10ms 간격으로 숫자 업데이트 및 CSS 애니메이션 적용 (`text-shadow`를 이용한 깜빡임 구현 권장). <br/>**CSS:** `animation: digital-count 0.1s steps(1, end) infinite;` |
| **트랜지션 타이밍** | 데이터 변동 시 트랜지션이 느껴져야 함. (빠른 변화가 핵심) | CSS Transition: `all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);` |

---

## 🛑 3. Disclaimer Modal/Gate 컴포넌트 명세서
**역할:** 사용자가 핵심 정보에 접근하기 전, 법적 책임 및 손실 인지 과정을 강제하는 인터럽터(Interceptor).

| 속성 | 상세 명세 (Art Direction Spec) | 개발 구현 사양 (CSS & Logic) |
| :--- | :--- | :--- |
| **표시 방식** | 화면 전체를 덮는 오버레이(Overlay) 형태로, 모든 사용자 액션을 차단한다. (Modal Lock) | `position: fixed; top: 0; left: 0; width: 100%; height: 100%; z-index: 9999;` |
| **Trigger** | 사용자가 핵심 CTA(예: '결과 보기')를 누르는 순간, 지연 시간 (Delay) 없이 즉시 나타나야 한다. | **JS Logic:** `event.preventDefault()` 후 Modal State를 `visible=true`로 전환. |
| **애니메이션** | 모달이 부드럽게 떠오르기보다, **'강제로 튀어나오는(Pop-in)' 듯한 느낌**을 주어 위압감을 높인다. | CSS Transition: `opacity 0 -> 1; transform: scale(0.9) -> 1; transition duration: 250ms ease-out;` (시각적 충격 최대화). |
| **콘텐츠 구조** | 1. 경고 헤드라인 (가장 크게, `#CC3333`). 2. 법적 고지 본문(작은 글씨로 무거움 부여). 3. 동의 체크박스 및 CTA. | **HTML Structure:** 명확한 시각적 위계 구조를 유지해야 한다. <br/>**CTA 버튼**: `button[disabled]` 상태가 기본이며, 사용자가 스크롤/스크롤을 강제하거나, '위험 인지' 문구를 클릭해야 활성화된다. (Anti-Loss Funnel) |
| **최종 CTA** | "손실 방지 및 즉시 시작하기" 등 이득 기반의 구체적 메시지를 사용한다. | `[근거: 지난 의사결정 로그]` 준수. 버튼은 `#0066CC` (Primary Accent) 컬러를 사용하여 '탈출구'처럼 보이게 한다. |

---

## ✨ 4. 통합 인터랙션 시퀀스 명세서
**목표:** 사용자의 흐름을 위기감 → 법적 인지 → 행동 유도로 강제한다.

| 단계 (Step) | 발생 지점 | 애니메이션/이벤트 | 시간 타이밍 (Timing) | 개발 가이드라인 |
| :--- | :--- | :--- | :--- | :--- |
| **A. 초기 접근** | 페이지 로드 직후 (Hero Section) | Loss Alert Bar가 Opacity 0에서 `Fade-In Up`하며 등장. | `t=0s`: Fade In Start. | 가장 먼저 사용자 눈에 들어와야 한다. 배경색(`#CC3333`)이 강렬해야 함. |
| **B. 위기 고지** | 사용자가 스크롤하여 특정 섹션 진입 시 | Loss Alert Bar의 글리치/플리커 효과가 2초 간격으로 발동한다. | `t=0s` (Entry): Glitch Start. `interval: 2000ms`. | 단순 배경이 아닌, 살아있는 '경고 시스템'처럼 보이게 구현해야 한다. |
| **C. Funnel 강제 진입** | 사용자가 CTA 클릭 시도 | Disclaimer Modal이 Pop-in하며 화면을 가로막는다. | `t=0s`: Instantaneous trigger. Transition: 250ms. | 모달의 배경은 미세한 `#CC3333` 오버레이를 유지하여 위협감을 잃지 않게 한다. |
| **D. 리스크 인지** | Modal 내에서 손실 계산기 조작 시 | Loss Counter가 플리커링하며 $lossTotal$을 업데이트한다. | `t=0s`: Live update loop. <br/>`[Loss Breakdown]` 섹션의 그래프가 3초에 걸쳐 애니메이션으로 채워진다 (Growth Chart). | **공식 명시:** "손실 = 시간 * 가치" 공식이 Modal 내에서 가장 크게, 반짝이는 효과와 함께 노출되어야 한다. |

---
*본 문서는 고고플랙스 Anti-Loss Funnel의 모든 핵심 컴포넌트 구현을 위한 최종 승인 사양입니다.*