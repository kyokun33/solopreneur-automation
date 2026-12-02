# 🚨 고고플랙스 Funnel UFD: Disclaimer Gate V3.0 (Development Ready)

## 1. 개요 및 목적
본 컴포넌트는 사용자가 정보 습득 단계(S0~S2)를 거쳐 **법적 책임과 재정적 리스크가 최고조**에 달했을 때, 자발적인 행동 전환(Conversion)을 유도하는 마지막 방어선입니다. 모든 요소는 '공포의 논리'를 따릅니다.

## 2. 디자인 시스템 (Design Tokens)
*   **Primary Background:** `#FFFFFF`
*   **Text Color:** `#1D1D1F`
*   **Warning Red:** `#CC3333`
*   **Action Red:** `#FF4444` (CTA 배경색)

## 3. 컴포넌트: Loss Counter (Loss Scorecard)
*   **API Input Variables:** `Time_Loss_Hours (Float)`, `Risk_Cost_USD (Float)`
*   **Display Formula:** Total Loss = Time_Loss * Value/Hour + Risk_Cost_USD
*   **State Transition Logic (JS):**
    1.  `S0: Initial`: Opacity(0) -> Fade-In Up (Animation: 0.8s).
    2.  `S1: Active`: `setInterval()` 기반으로 점진적 증가 애니메이션 (`+1` 단위). 값 표시 시 경미한 글리치 트랜지션 적용.
    3.  `S2: Peak`: 값이 특정 임계점(예: $500)을 넘어서면, **글리치/쉐이크 효과 강도 3배 증가**. 모든 숫자에 `Warning Red (#CC3333)` 오버레이를 적용하고, 배경에 미세한 노이즈 필터 추가.

## 4. 컴포넌트: Disclaimer Gate (최종 CTA)
*   **Trigger:** 사용자가 S2 단계의 리스크 레벨을 인지했을 때 강제적으로 활성화됨.
*   **HTML Structure:** Full-screen Overlay (`position: fixed; top: 0; left: 0; width: 100%; height: 100%; z-index: 9999;`).
*   **Visual Effect (CSS/JS):**
    *   **Animation:** `transform: scale(1.02)`로 화면을 약간 확대하며 진입 (`Scale-Up` 애니메이션).
    *   **Glitch Layer:** 배경에 CSS Pseudo-element를 활용하여 간헐적인 RGB 채널 분리 및 짧은 `skew()` 변형 효과를 줍니다. (주기: 1~3초마다 무작위 발동).
*   **CTA Button Spec:**
    *   **Text:** "🚨 당신의 [법적/재정적] 리스크, 즉시 방지하기" (이득 기반 카피라이팅 원칙 준수)
    *   **Interaction:** Hover 시 `#FF4444` 배경에 `0.3s ease-in-out`으로 강한 펄스 애니메이션 적용. 클릭 시 Funnel의 유료 서비스 페이지로 이동하며, **클릭 성공 여부를 트래킹해야 함.**

---