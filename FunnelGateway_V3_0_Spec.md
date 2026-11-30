# 🚨 Funnel Gateway V3.0: Loss Scorecard 인터랙티브 시스템 명세서 (Final Spec)
**(Version 3.0 | 개발팀용)**

## 🎯 1. 목표 및 역할 정의
**목표:** 사용자가 자신의 법적/재정적 리스크(Loss)를 실시간으로 인지하게 하여, 고고플랙스 서비스의 필요성을 최대치로 느끼게 한다. 단순한 카운터가 아닌, **'위기감 상승 곡선'을 시각화하는 인터랙티브 위젯**이다.
**핵심 기능:** `Loss Scorecard` 컴포넌트가 시간 흐름(Time Flow) 및 입력 데이터에 따라 점진적으로 변화하며 사용자의 공포심리를 자극한다.

## 🎨 2. 디자인 토큰 시스템 (Design Tokens)
모든 시각 요소는 이 토큰을 기반으로 하며, 특히 '손실' 관련 요소에는 경고색이 절대적으로 적용되어야 한다.

| 토큰 이름 | 역할 정의 | 컬러 코드 (HEX) | CSS/UX 규칙 | 근거 |
| :--- | :--- | :--- | :--- | :--- |
| `color-primary` | 기본 배경 및 여백 | `#FFFFFF` | 모든 컴포넌트의 베이스 배경. 깨끗한 느낌 유지. | Apple-style Minimalist UI/UX Designer Rules [근거: Self-RAG] |
| `color-secondary` | 섹션 구분, 카드 배경 | `#F5F5F7` | 정보 그룹화 및 시각적 피로도 감소. | Apple-style Minimalist UI/UX Designer Rules [근거: Self-RAG] |
| **`color-loss`** | **손실액 표시, 리스크 경고 (Critical)** | `#CC3333` | 모든 손실 수치(금전적, 시간적)와 위기 상황의 배경/텍스트. | 2026-11-30T01:27 [근거: 지난 의사결정 로그] |
| `color-gain` | 이득/해결책 강조 (CTA 직전) | `#0066CC` | 솔루션의 가치, 해결될 리스크 금액 등을 긍정적으로 부각. | Apple-style Minimalist UI/UX Designer Rules [근거: Self-RAG] |
| `color-text-base` | 일반 본문 텍스트 | `#1D1D1F` | 높은 가독성을 위한 진한 회색. | Apple-style Minimalist UI/UX Designer Rules [근거: Self-RAG] |

**타이포그래피 (Typography):**
*   **폰트:** Pretendard 또는 Inter (Sans-serif).
*   **Hierarchy Rule:** `Loss Scorecard`의 핵심 수치(`$XX,XXX.00`, `XX시간`)는 **H1/Bold(Weight 700)**를 사용하여 화면에서 가장 크게 노출되어야 한다.

## 💻 3. API 및 인터랙션 스펙 (State Machine Logic)
Loss Scorecard의 변화는 단순한 숫자 업데이트가 아니라, **상태 기계(State Machine)** 방식으로 정의되어야 하며, 각 상태 전환마다 명확한 시각적/청각적 반응이 발생해야 한다.

**A. 데이터 흐름 (Input Variables):**
1.  `input_time_spent`: 현재 사용자가 노출된 시간 (초).
2.  `input_data_gap`: 법적으로 미확인 리스크의 크기 (예: 'Provenance' 누락으로 인한 예상 벌금).
3.  `current_loss_score`: 계산된 총 손실 점수 (`time * rate + data_gap`).

**B. 핵심 상태 전환 (State Transition):**

| State | 조건 트리거 (Trigger) | Loss Score 변화 | UI/UX 반응 (Visual & Audio) | CTA 활성화 여부 |
| :--- | :--- | :--- | :--- | :--- |
| **S0: Neutral (초기)** | 페이지 로드 / 최초 리스크 입력 | Low ($0~$500) | `color-primary` 배경, 차분한 텍스트. Loss Score가 느리게 Fade-In Up 한다. | 비활성 (CTA 숨김) |
| **S1: Warning (주의)** | 중간 수준의 데이터 누락 발견 | Medium ($500~$5,000) | `color-loss` 경고색이 점진적으로 배경에 스며들기 시작함(Gradient Overlay). 낮은 톤의 사이렌 사운드가 반복됨. | 부분 활성 (정보 제공 CTA만 노출) |
| **S2: Critical (위험)** | 법적/시간 리스크 임계치 초과 (Funnel Trigger) | High ($5,000+ / Major Gap) | 🚨 **전체 화면에 `color-loss` 오버레이(Overlay)**. 경고 메시지가 플래싱(Flashing) 효과를 동반하며 나타남. 사이렌 사운드가 최대 볼륨으로 급상승. | **최대 활성 (손실 방지/즉시 시작 CTA만 노출)** |
| **S3: Resolution (해결)** | 솔루션 제시 및 결제 직전 | Loss Score가 감소하는 애니메이션 효과 (잠정적) | `color-gain`을 포인트로 사용. 경고색이 점차 줄어들며 희망적인 톤으로 전환됨. 부드러운 트랜지션을 적용하여 안도감을 유도. | 최종 활성 (결제 버튼) |

## ✨ 4. 애니메이션 및 인터랙션 가이드라인: '점진적 공포감' 설계
이 섹션은 단순한 디자인을 넘어, 사용자의 심리 상태를 조작하는 핵심적인 기술 명세입니다. **절대적으로 감정의 고조(Escalation)가 느껴지도록 구현되어야 합니다.**

### 4-1. 시각적 공포 증폭 (Visual Escalation):
*   **점진적 오버레이:** Loss Score가 임계치를 넘을 때마다, 배경에 적용되는 `color-loss`의 불투명도(Opacity)와 채도(Saturation)를 선형적으로 증가시켜야 합니다. (예: 20% → 50% → 100%).
*   **글리치/노이즈 효과:** S2 상태 진입 시, 화면 전체에 미세한 디지털 노이즈(Digital Noise/Glitch Effect)와 크로마틱 아베레이션(Chromatic Aberration) 필터를 짧게 적용하여 '시스템 오류'라는 인식을 심어주어야 합니다.
*   **Loss Counter 변화:** 숫자가 변할 때, 일반적인 `transition: 0.3s`를 사용하지 않고, **점프-증폭(`Snap & Amplify`) 애니메이션**을 사용하여 수치가 폭발적으로 증가하는 느낌을 주어야 합니다.

### 4-2. 청각적 공포 증폭 (Auditory Escalation):
*   **사이렌 사운드:** 사이렌은 단순히 반복되는 소리가 아니라, Loss Score가 특정 임계치를 돌파할 때마다 **주파수(Frequency)와 볼륨이 증가하는 패턴**을 가져야 합니다. (Low Pitch → High Pitch).
*   **사운드 큐(Sound Cue):** S2 상태 진입 시, 경고음 외에 짧은 '경고 메시지 음성' (예: "주의", "심각한 리스크")을 삽입하여 법적 공포감을 극대화합니다.

## ✅ 요약 및 개발팀 액션 아이템
1.  **개발 언어 명세:** 모든 애니메이션과 상태 전환은 React의 State Management와 Framer Motion/GSAP 라이브러리를 사용하여 구현할 것을 권장함.
2.  **테스트 케이스 필수 포함:** S0 $\to$ S1, S1 $\to$ S2, S2 $\to$ S3의 모든 상태 전환 지점에서 예상되는 시각적/청각적 오류를 테스트하는 E2E 테스트 코드를 작성해야 함.

---
*이 문서는 고고플랙스 Anti-Loss Funnel 전략을 기술적으로 완성시키는 최종 설계 명세서입니다.*