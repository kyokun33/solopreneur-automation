# 📝 E2E 테스트 시나리오: Anti-Loss Funnel - Disclaimer Gate (v2.0)

## 목표
사용자가 법적 동의(Consent)를 완료하고, 시스템이 해당 상태를 **전역적으로** 인식하여 모든 후속 인터랙션(경고/Glitch/Funnel 전환)을 정상적으로 트리거하는지 검증합니다. 이 시나리오는 클라이언트 로직과 서버 API 연동까지 포함해야 합니다.

## 🔑 전제 조건
1.  **Context Provider:** `DisclaimerGateContext`가 LocalStorage를 통해 상태(`isLegalConsentGiven`)를 안정적으로 관리함. [근거: Step 1]
2.  **UI 컴포넌트:** Glitch/Flicker 효과 및 경고 모달이 이 Context의 값을 읽어 애니메이션을 실행함.
3.  **API 연동:** Funnel 전환에 필요한 서버 측 리스크 계산 API가 정상 작동한다고 가정합니다.

## 🧪 테스트 케이스 목록

| ID | 시나리오 (사용자 액션) | 초기 상태 (`isLegalConsentGiven`) | 기대 결과 (System Behavior) | 검증 요소 |
| :---: | :--- | :---: | :--- | :--- |
| **T-01** | 페이지 최초 로드 (로컬 저장소에 값 없음) | `false` | 1. Disclaimer Gate 컴포넌트가 화면 최상단(Hero 섹션 직전)에서 강제 노출됨. <br>2. 모든 Funnel CTA는 비활성화되며, 경고 오버레이(`Loss Accent: #CC3333`)가 배경을 가림. | Context 초기화, UI Blockage |
| **T-02** | Disclaimer Gate 완료 -> 동의 버튼 클릭 | `false` $\rightarrow$ `true` | 1. 게이트 컴포넌트가 부드럽게 페이드아웃 처리됨 (Transition: 0.5s). <br>2. Context Provider에 `true` 저장 및 LocalStorage 업데이트 확인. <br>3. Funnel의 메인 CTA가 활성화되며, Glitch/Flicker 효과가 정상적으로 트리거되도록 배경이 전환됨. | State Transition, UI Enablement |
| **T-03** | 새로고침 발생 (LocalStorage 유지) | `true` $\rightarrow$ `true` | 1. Disclaimer Gate 컴포넌트가 **최초 로딩 애니메이션을 건너뛰고**, 즉시 배경에 Glitch/Flicker 효과와 함께 메인 Funnel 콘텐츠를 보여줌. <br>2. (Critical Check) 사용자에게 재동의를 요구하는 메시지가 절대 나타나지 않아야 함. | Persistence, UX Flaw Prevention |
| **T-04** | 동의 상태 강제 초기화 (테스트 전용) | `true` $\rightarrow$ `false` | 1. 사용자가 개발자 도구에서 LocalStorage 값을 수동으로 삭제하거나 변경할 경우, T-01과 동일하게 게이트가 재노출됨. <br>2. 시스템 로그에 'Consent Lost: Re-Gate Required' 경고를 기록함. | Failure State Handling |

## 🛠️ 개발자 참고 사항
*   **Trigger:** 모든 UI 컴포넌트의 `onClick` 핸들러 및 마운트 시점(`useEffect`)은 반드시 `useContext(DisclaimerGateContext)`를 통해 현재 법적 상태를 확인해야 합니다.
*   **Visualization:** T-02에서 Funnel이 활성화될 때, 배경 애니메이션은 단순한 CSS 변경이 아닌, **`Loss Aversion`을 강조하는 시각 효과 (Glitch/Flicker)**와 연동되어야 함을 명시합니다.