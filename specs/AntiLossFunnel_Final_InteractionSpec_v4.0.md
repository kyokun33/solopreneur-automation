# 🚨 Anti-Loss MVP Funnel: 통합 인터랙션 명세서 (Developer Ready) V4.0

## 📜 개요 및 목표
이 문서는 고고플랙스의 핵심 수익화 동력인 'Anti-Loss Funnel'의 사용자 경험(UX)과 기술적 구현(Tech Spec)을 최종 확정합니다. 모든 인터랙션은 **사용자의 법적 리스크 인지 (Fear)**를 극대화하고, 이를 해결하기 위한 유료 서비스 사용으로 자연스럽게 유도하는 것이 목표입니다.

**핵심 원칙:**
1.  **글로벌 상태 관리:** 모든 핵심 사용자 상태(예: `has_consent`, `loss_score`)는 `localStorage` 기반의 전역 진실 공급원(Single Source of Truth)을 따른다. [근거: 2026-12-02T04-27]
2.  **위기감 부여:** 중요한 상태 변화 시에는 단순한 트랜지션이 아닌, `Glitch/Flicker` 효과를 의무적으로 적용하여 '시스템 경고' 느낌을 준다. [근거: 2026-12-02T03-57]
3.  **컬러 활용:** 위험(Warning) 관련 UI는 무조건 `Warning Red (#CC3333)`를 사용한다.

## 🧩 1. 필수 컴포넌트 스펙 (Consent Checkbox & Disclaimer Gate)

사용자가 서비스를 이용하기 위해 반드시 거쳐야 하는 법적 동의 게이트입니다. 이 요소가 Funnel 진입의 핵심 트리거입니다.

### 📐 Props 정의
| Prop | 타입 | 설명 | 기본값 | 필수 여부 |
| :--- | :--- | :--- | :--- | :--- |
| `is_visible` | Boolean | 동의 게이트 표시 여부 (전역 상태에 따라 결정) | `true` | Yes |
| `user_consent` | String/Boolean | 사용자의 법적 동의 상태 (`'pending'`, `'accepted'`, `'rejected'`) | `'pending'` | Yes |
| `on_submit` | Function | 동의 버튼 클릭 시 호출되는 함수 (Funnel 진행 여부 결정) | N/A | Yes |

### 🖥️ 인터랙션 로직 흐름
1.  **[Initial State]**: Funnel 진입 -> 체크박스 및 경고 문구가 Opacity 0에서 Fade-In Up 애니메이션으로 등장합니다. (최소 `transition: 0.5s`) [근거: Self-RAG - 초기 상태]
2.  **[Interaction: Checkbox Click]**: 사용자가 동의 체크박스에 체크하면, 경고 문구(`Disclaimer Text`)가 잠시 **진동(Shake/Vibrate)** 애니메이션을 일으킨 후, 녹색 계열의 임시 성공 피드백을 줍니다. (잠깐의 안도감)
3.  **[Interaction: Submit Click]**: `on_submit` 함수 실행 직전, 시스템은 다음 상태를 확인합니다:
    *   **If `user_consent` == `'pending'`**: "⚠️ **경고! 법적 동의가 필요합니다.**" 메시지를 팝업(2.1 참조)으로 강제 표시하고 제출을 차단합니다.
    *   **If `user_consent` == `'accepted'`**: Funnel 다음 단계로 부드럽게 이동하며, 배경에 **Success Glitch/Flicker** 효과를 짧게 적용하여 '안정적 진입' 느낌을 줍니다.

### ✨ CSS/Animation Spec (Checkbox)
*   **Style:** 커스텀 체크박스 형태로 디자인합니다. 단순한 기본 HTML `<input type="checkbox">` 사용 금지. [근거: Apple-style Minimalist UI/UX Designer Rules]
*   **Hover/Active**: `:focus` 시, `ring` 효과와 함께 **Soft Shadow**를 적용하여 버튼이 눌리는 느낌을 극대화합니다.
*   **Error State:** 체크박스 영역에 포커스가 가해지거나 동의가 필요한 경우:
    ```css
    .consent-container[data-error] {
        border: 2px solid #CC3333; /* Warning Red */
        animation: shake 0.3s cubic-bezier(.36,.07,.19,.97) both;
    }
    @keyframes shake { ... }
    ```

## 팝업/모달 컴포넌트 스펙 (Warning Modal & Loss Trigger)

서비스 이용 중 법적 리스크가 감지되거나, 핵심 정보를 놓칠 위험이 있을 때 강제적으로 노출되는 모달입니다.

### 📐 Props 정의
| Prop | 타입 | 설명 | 기본값 | 필수 여부 |
| :--- | :--- | :--- | :--- | :--- |
| `is_open` | Boolean | 모달 표시 상태 (Funnel 로직에 의해 트리거됨) | `false` | Yes |
| `trigger_type` | Enum | 팝업의 발생 원인 (`'legal'`, `'loss'`, `'info'`) | N/A | Yes |
| `on_close` | Function | 사용자가 모달을 닫았을 때 호출되는 함수 | N/A | Yes |

### 🖥️ 인터랙션 로직 흐름 (🚨 Warning Modal)
1.  **[Trigger]**: Funnel 특정 지점(예: T=5:00 또는 결제 직전)에서 `trigger_type`이 `'loss'`일 때, 모달을 **Fade-In/Scale Up**으로 강제 오픈합니다.
2.  **[Content Flow]**: 모달 내에는 반드시 다음 3단계 구조가 포함되어야 합니다.
    *   **H1 (Headline)**: "🚨 위험 경고! 당신의 AI 결과물은 법적 리스크에 노출될 수 있습니다." (`Warning Red` 사용) [근거: 지난 의사결정 로그]
    *   **Loss Counter 위젯**: 이 모달 내부에 **실시간 Loss Scorecard 위젯 (1.2 참조)**이 임베딩되어, 잠재적 손실을 즉시 시각화합니다.
    *   **CTA 버튼:** '손실 방지 계획 수립하고 안전하게 계속하기' (이득 기반 문구)

### ✨ CSS/Animation Spec (Modal & Glitch Effect)
*   **Transition**: 모달은 `backdrop-filter: blur(8px)`가 적용된 반투명 배경을 사용하며, 등장 시 `Scale Up`과 함께 **Glitch 효과**를 줍니다. [근거: Apple-style Minimalist UI/UX Designer Rules]

    ```css
    /* Glitch Effect CSS Class */
    .glitch-active {
        animation: glitch_flash 0.1s steps(1, end) infinite;
        text-shadow: -2px 2px #CC3333, 2px -2px #FF9999; /* Red/Pink shift */
    }
    @keyframes glitch_flash { ... }
    ```

## 📊 2. 핵심 위젯 스펙 (Loss Scorecard Interactive Widget)

이 위젯은 모든 Funnel 페이지에 임베딩되어 사용자가 *직접* 자신의 손실을 계산하게 만드는 중심 요소입니다.

### 📐 Props 정의
| Prop | 타입 | 설명 | 기본값 | 필수 여부 |
| :--- | :--- | :--- | :--- | :--- |
| `time_input` | Number | 사용자가 입력한 총 업무 시간 (Time-Loss) | N/A | Yes |
| `rate_input` | Number | 사용자의 시간당 가치 ($/hr) | N/A | Yes |
| `risk_factor` | Number | AI 결과물 법적 리스크 계수 (0.1 ~ 1.0) | 0.5 | Yes |

### 🖥️ 인터랙션 로직 흐름 (Loss Calculation Cycle)
1.  **[Initial State]**: 사용자가 첫 번째 필드(`time_input`)에 값을 입력하면, 위젯이 **부드럽게(Smooth Transition)** 활성화됩니다. [근거: Self-RAG - 초기 상태]
2.  **[Calculation Trigger]**: 모든 필수 Prop 값 (`time_input`, `rate_input`, `risk_factor`)을 입력 완료하고 '계산하기' 버튼을 누를 때 트리거됩니다.
3.  **[Visual Feedback]**: 계산 로딩 시, 위젯 전체가 찰나의 **Glitch/Flicker** 효과와 함께 잠시 멈춥니다. (시스템이 치열하게 데이터를 처리하는 느낌)
4.  **[Output Display]**: 최종 손실 금액(Loss Score)이 가장 크고 비비드한 폰트로 출력됩니다. 이 수치 옆에 **"손실 = 시간 * 가치 + 리스크 비용"** 공식이 반드시 명시되어 신뢰도를 확보합니다. [근거: Self-RAG - 공식 명시]

### ✨ CSS/Animation Spec (Loss Scorecard)
*   **Transition**: 모든 값 변경(예: `time_input` 값이 바뀔 때)은 즉각적이지 않고, 부드러운 **`ease-out` 트랜지션**을 사용하여 변화의 과정을 인지시킵니다. (`transition: all 0.3s ease-out;`)
*   **Highlight**: 최종 손실 금액(Loss Score)이 계산되어 나타날 때, 해당 숫자만 `Scale Up` 애니메이션과 함께 **Warning Red**로 강조되며 등장해야 합니다.

---