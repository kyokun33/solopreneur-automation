# Anti-Loss Funnel: 인터랙티브 프로토타입 상세 명세서 V2.0 (개발팀용)

**[목표]**
데이터 손실 위험 인지(Panic) $\rightarrow$ 시스템 오류 강제 유발(Failure State) $\rightarrow$ 법적 동의 확보(Disclaimer Gate)까지, 모든 사용자 여정을 포함하는 인터랙티브 프로토타입의 최종 개발 스펙을 제공한다. 이 Mockup은 '시각적 위기감'을 극대화하고 '법적 안전장치'를 강제 삽입하여 궁극적으로 고객의 행동을 유도하는 것을 목표로 한다.

**[핵심 디자인 원칙 준수]**
*   **Anti-Loss Color:** `#CC3333` (Warning Red)을 모든 손실 관련 시각 요소에 의무 적용한다.
*   **UI Style:** Apple-style Minimalist UI/UX Designer Rules를 기본 배경 및 인터페이스에 유지하며, 위기 상황에서만 극도의 불안정성을 부여한다.
*   **Funnel Logic:** 사용자 경험의 핵심은 '문제 제기(손실 인식)' $\rightarrow$ '불안감 증폭' $\rightarrow$ '강제적 해결책 제시(Anti-Loss Product)' 순서여야 한다.

---

## 🔴 섹션 I: Hero/Loss Recognition (데이터 손실 위험 인지)
**[목적]** 사용자에게 가장 먼저, 그리고 가장 강력하게 '손실의 존재'를 인식시킨다. 페이지 로딩과 동시에 공포감을 유발해야 한다.
**[위젯] Loss Scorecard (Live Counter)**
*   **구성:** `Time-Loss`와 `Risk-Cost` 두 가지 축으로 구성되며, 합산된 총 손실액이 중앙에 가장 큰 폰트로 노출된다.
*   **인터랙션 Spec:**
    1.  **Initial State:** 위젯은 Opacity 0에서 시작하며, 페이지 로드 후 **Fade-In Up 애니메이션 (Duration: 1s)**을 적용한다.
    2.  **Trigger:** 사용자 스크롤이 Loss Scorecard 영역에 도달하는 순간(Scroll Trigger), 카운터 숫자가 매우 빠르게 상승하며 불안감을 증폭시킨다 (**Count-Up Animation, Speed: High**).
    3.  **Visual Cue:** 현재 계산된 손실액 옆에는 작은 경고 아이콘(⚠️)과 함께 "🚨 위험 감지됨" 텍스트가 `#CC3333`으로 깜빡이는 애니메이션을 적용한다 (**Blinking Effect: Low Frequency, Red Color**).
*   **애니메이션/UI 트리거:** `transition: transform 0.5s cubic-bezier(0.25, 1, 0.5, 1);` (부드러우나 강렬한 변화)

## ⚠️ 섹션 II: Pain Point & Failure State Trigger (불안감 증폭 및 시스템 오류 유도)
**[목적]** 사용자가 스스로의 데이터가 '위험'에 노출되었다고 느끼게 만들고, 실제 기술적인 실패를 시뮬레이션하여 공포감을 극대화한다.
**[컴포넌트] Legal Gateway Mockup & Failure State Overlay**
*   **인터랙션 Spec:**
    1.  **Trigger:** 사용자가 특정 기능(예: 데이터 다운로드 버튼)을 클릭하는 순간, 정상적인 API 응답 대신 **`403 Forbidden` 오류 상태를 강제 시뮬레이션**한다. (개발팀은 이 실패 코드를 반드시 구현해야 함.)
    2.  **Visual Effect (Failure State):** 화면 전체가 즉시 붉은색의 깜빡임(Red Flash/Flicker Effect)으로 오버레이된다. (`background-color: #CC3333; opacity: 0.8; animation: flicker 0.1s infinite alternate;`)
    3.  **Error Message:** 화면 중앙에 `[SYSTEM ERROR: ACCESS DENIED - 법적 동의 필수]` 라는 메시지를 **Glitch/Static Effect** 애니메이션과 함께 표시한다. (텍스트가 짧게 깜빡이며 왜곡되는 효과)
*   **애니메이션/UI 트리거:** 이 단계에서는 미니멀리즘 원칙을 의도적으로 파괴하여 '시스템의 불안정성' 자체를 디자인 요소로 활용하는 것이 핵심이다.

## 🔒 섹션 III: Disclaimer Gate (법적 동의 강제 게이트)
**[목적]** 모든 위기 상황과 실패 경험 이후, 사용자가 '어쩔 수 없이' 법적 고지 및 동의 절차를 거치도록 강제한다. 이 영역이 최종 목표 지점(Goal State)이다.
**[컴포넌트] Mandatory Consent Modal/Overlay**
*   **Flow Path:** 섹션 II에서 시스템 오류가 발생하면, 해당 에러 메시지가 사라지지 않고 **`Disclaimer Gate` 모달로 덮어씌워진다.** (모달은 배경 전체를 어둡게 처리하고 중앙에 배치된다.)
*   **Interaction Spec:**
    1.  **Lockdown:** 사용자는 이 모달이 활성화된 동안에는 *절대로* 뒤의 콘텐츠(Loss Scorecard 등)로 돌아갈 수 없도록 스크롤 및 클릭을 물리적으로 차단해야 한다 (**Modal Lockout: Yes**).
    2.  **Content Emphasis:** '본 서비스는 귀하의 데이터 손실 위험에 대한 **면책 고지**를 전제로 합니다.'와 같은 문구가 `#CC3333`으로 강조되며, 법적 조항(TOS) 링크가 명확하게 존재해야 한다.
    3.  **Final CTA:** 버튼은 '동의하기'가 아닌, **'데이터 손실 위험 인지 및 Anti-Loss 계획 수립에 동의하고 진행하기'** 와 같이 이득 기반의 긴 문구여야 하며, `#0066CC` (신뢰 포인트 컬러)를 사용해야 한다.

---
## 📐 전체 Flow Path 시퀀스 다이어그램 (Sequence Diagram)

```mermaid
sequenceDiagram
    participant U as User
    participant W as Web Interface (Client)
    participant B as Backend/API Gateway
    participant S as Legal Service (Disclaimer Gate)

    U->>W: 1. 페이지 접속 및 데이터 요청 (Loss Trigger)
    Note over W: [Anti-Loss Funnel 시작]
    W-->>W: Loss Scorecard 로드 / 애니메이션 (Fade-In Up, Blink Red)
    loop Use Case Cycle
        U->>W: 2. 핵심 기능 사용 시도 (데이터 요청)
        W->>B: API Call Attempt (Data Processing)
        alt 성공 시나리오 (Success Path)
            B-->>W: Success Response (Green/Blue Feedback)
        else 실패 시나리오 (Failure State - 목표 경로)
            B->>W: 403 Forbidden Error Code + Loss Warning Payload
            Note over W: [🔴 FAILURE TRIGGER] 시스템 불안정성 강제 노출
            W-->>U: Glitch Effect / Red Flash Overlay (Critical Failure)
        end
    end

    alt 실패 시나리오 후 (Failure State Aftermath)
        W->>S: 3. Legal Consent Request (Funnel Lock)
        Note over S: [🚨 강제 게이트 활성화] 사용자의 선택권을 박탈하는 모달 오버레이
        U->>W: '동의하기' 버튼 클릭 (Acceptance)
        W-->>B: Final Agreement Signal
    end

```

---
**[개발팀 QA 체크리스트]**
1.  ✅ **상태 전이(State Transition):** Loss Recognition $\rightarrow$ Failure State $\rightarrow$ Disclaimer Gate가 논리적으로 강제되는지 테스트한다.
2.  ✅ **애니메이션:** 모든 경고/실패 애니메이션은 사용자가 *'불편함'*을 느끼도록 설계되었는지 검증한다. (너무 부드럽게는 안 됨)
3.  ✅ **법적 고지 강제성:** Disclaimer Gate가 활성화되면 다른 어떤 인터랙션으로도 우회할 수 없는지 확인한다.