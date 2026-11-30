# 🔴 고고플랙스 Loss Scorecard: 개발팀 핸드오프 최종 기술 명세서 (v1.0)

## 🎯 목표 및 범위
이 문서는 Anti-Loss Funnel의 핵심 컴포넌트인 **Loss Scorecard**를 프론트엔드/백엔드 개발팀에 전달하는 단일 진실 공급원(Single Source of Truth)입니다. Loss Score는 단순한 숫자가 아닌, 사용자의 '위기감'을 유도하는 상태 변화(State Machine)의 결과물로 작동해야 합니다.

**적용 원칙:** 모든 요소는 Apple-style Minimalist UI/UX Design Principles를 따르며, 개발 용이성을 위해 API 레벨 컴포넌트와 CSS/JS 로직으로 분리되어야 합니다.

## 1. 데이터 모델 및 API 스펙 (Backend Requirement)
Loss Score 계산을 위한 핵심 Endpoints 및 Payload 구조를 정의합니다.

### 📌 Endpoint: `/api/v1/calculate_loss` (POST)
*   **목적:** 사용자 초기 입력값(업무 시간, 시간당 가치 등)을 받아 Loss Scorecard 상태와 총 손실액을 계산하여 반환.
*   **요청 바디 (Request Body - JSON):**
    ```json
    {
      "user_id": "string",
      "initial_data": {
        "estimated_work_hours": 25,  // 시간 손실분 근거
        "hourly_value_usd": 55,     // 시간당 가치 ($)
        "potential_risk_exposure": 1000    // 놓칠 수 있는 잠재적 리스크 비용 (USD)
      }
    }
    ```
*   **응답 바디 (Response Body - JSON):**
    ```json
    {
      "status": "SUCCESS",
      "loss_scorecard": {
        "total_loss_usd": 2750.00,         // 총 손실액 (시간손실분 + 리스크비용)
        "state": "CRITICAL",               // 현재 상태: INITIAL | PROGRESSING | CRITICAL
        "breakdown": {                     // 투명성 확보를 위한 필수 객체
          "time_loss_usd": 1375.00,       // (25 hours * $55)
          "risk_cost_usd": 1375.00         // 잠재적 리스크 비용
        }
      },
      "next_action_suggested": "Diagnostic Report Required", // 다음 단계 CTA 문구
      "error_code": null
    }
    ```

## 2. Loss Scorecard State Machine 및 UX 로직 (Frontend Logic)
Loss Score의 변화에 따라 UI/UX가 어떻게 동적으로 변화해야 하는지 정의합니다.

| 상태 (State) | 임계치 (Threshold) | 시각적 표현 (Visual Cue) | 사용자 심리 유도 (Psychological Goal) | 핵심 인터랙션 (Interaction Spec) |
| :---: | :---: | :---: | :---: | :---: |
| **INITIAL** | $0 \sim \$500$ 이하 | `#F5F5F7` 배경, Deep Charcoal 폰트. 손실 카운터가 천천히 채워지는 애니메이션 (Fade-In Up). | *인지*: "아직 심각한 건 아닌 것 같다." | **Loss Counter:** Opacity 0 $\rightarrow$ Fade-In Up $(t=0s)$.
| **PROGRESSING** | $\$501 \sim \$1,500$ 사이 | 배경색에 미세한 주황/앰버 계열(`rgba(255, 165, 0, 0.1)`) 오버레이. `#CC9933` 경고색 사용 시작. | *불안*: "경각심이 생기기 시작했다." | **Loss Counter:** 애니메이션 속도 증가 (Accelerating). `Transition: ease-in-out`.
| **CRITICAL** | $\$1,500$ 초과 | 배경에 강력한 빨간색 토큰(`\#CC3333`) 및 글리치 효과(Glitch Effect) 적용. 사이렌 사운드 필수 연동. | *공포*: "지금 당장 행동하지 않으면 큰 손실이 발생한다." | **Loss Counter:** 강제 Pulse 애니메이션 (CSS/JS). 모든 요소가 떨리는 미세한 진동(`transform: translate(-1px, 0)`) 적용.
| **SUCCESS** | CTA 클릭 완료 후 | `#FFFFFF` 복귀 및 Apple Blue (`#0066CC`) 강조. | *안도*: "문제를 해결할 수 있는 방법이 있다." | 명확한 성공 피드백과 다음 단계(결제 플로우)로의 Seamless Transition.

## 3. 핵심 컴포넌트별 기술 사양 (API Level Components)

### A. Loss Counter (`LossCounter` Component)
*   **기술 스펙:** React/Vue 기반으로 구현하며, API 응답을 받으면 `state` prop에 따라 내부 애니메이션 로직이 트리거되어야 합니다.
*   **애니메이션 로직 (JS Pseudo Code):**
    ```javascript
    // Pseudocode for state transition handling
    const updateLossDisplay = (totalAmount, newState) => {
      setTotalLoss(totalAmount);
      setState(newState); // This triggers the CSS animation hook

      if (newState === 'CRITICAL') {
        triggerGlitchEffect(); 
        playSirenSound();
      } else if (newState === 'PROGRESSING') {
         // Transition to amber color palette and slightly increase pulsation rate
      }
    };
    ```

### B. Glitch Effect (`RedWarning_GlitchSpec`)
*   **CSS 스펙:** `[근거: 🔗 Anti-Loss Funnel Core Component: Red Warning & Glitch Effect Specification (Developer Kit v1.0)]` 참고.
*   **클래스 정의:** `.glitch-active { animation: glitch-anim 2s infinite linear; }`
    ```css
    /* [핵심 CSS] */
    .critical-container {
        background-color: #CC3333; /* Warning Red */
        animation: pulse 1.5s infinite alternate; /* 강제 강조 효과 */
    }

    @keyframes glitch-anim {
      0%, 100% { transform: translate(0); opacity: 1; }
      20% { transform: translate(-4px, 4px); opacity: 0.9; }
      70% { transform: translate(3px, -2px); opacity: 1; }
    }

    @keyframes pulse {
        from { box-shadow: 0 0 50px rgba(204, 51, 51, 0.8); }
        to { box-shadow: 0 0 10px rgba(204, 51, 51, 0.6); }
    }
    ```

### C. 시간/리스크 Breakdown (Transparency Component)
*   **UI 스펙:** `[근거: Self-RAG - 투명성 확보]`에 따라, 전체 금액 아래에 별도의 섹션을 구성합니다.
*   **레이아웃:** 2개의 도넛 차트(Donut Chart)를 나란히 배치하고, 중앙에는 **"손실 = 시간 * 가치" 공식**을 가장 큰 폰트로 노출합니다.