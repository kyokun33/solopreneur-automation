# 🚨 고고플랙스 Anti-Loss Funnel: Webhook 실패 시퀀스 통합 Mockup & Spec v1.0

## 🎯 목표
Webhook(결제 상태 확인) 처리 과정에서 기술적 오류가 발생했을 때, 사용자가 느끼는 공포감과 손실 위험을 극대화하여 법적 고지 게이트로 강제 유도하는 인터랙티브 명세서.

---

### 💾 섹션 1: Loss Scorecard Live Widget (위기 감지 시스템)
**[기술 요구 사항]**
*   **데이터 바인딩:** `current_loss_score` = TimeLoss + RiskCost
*   **정상 상태 CSS/UX:** `#F5F5F7` 배경, 트랜지션: `transition: 0.3s ease-in-out;`
*   **🚨 Failure State (Error Trigger):**
    *   **Color Change:** 즉시 `#CC3333` (Loss Accent Red)로 변경.
    *   **Animation:** 깜빡이는 글리치 효과 (`animation: flicker 0.1s infinite alternate;`). 이는 데이터가 불안정하다는 느낌을 시각적으로 전달해야 함.
    *   **Overlay:** 위젯 위에 `opacity: 1`의 `#CC3333` 배경 오버레이를 추가하고, "⚠️ Data Integrity Compromised" 경고 문구를 중앙에 배치합니다.

### 📄 섹션 2: 법적 고지 게이트 (The Mandatory Gate)
**[트리거 조건]**
*   Loss Scorecard가 실패 상태(`Failure State`)로 진입하는 순간, 즉시 전 화면을 가리는 모달(Modal Overlay)이 나타납니다.

**[Mockup 구조 및 카피라이팅]**
1.  **배경:** `#FFFFFF` 위에 반투명한 어두운 블러 배경 (`backdrop-filter: blur(5px);`)을 적용하여, 사용자의 시선이 오직 경고 메시지에만 집중되도록 합니다.
2.  **헤드라인 (H2):** `[Loss Accent Red]` 및 최대 폰트 크기. "🚨 위험 경보: 데이터 손실 리스크가 감지되었습니다."
3.  **본문:** Deep Charcoal (`#1D1D1F`) 사용. "현재 시스템은 결제 상태를 최종적으로 확인하지 못했습니다. 이로 인해 귀하의 자산에 대한 법적, 재정적 불확실성이 발생할 수 있습니다. **다음 단계 진행을 위해서는 필수적인 법적 동의 절차(Disclaimer Gate)가 필요합니다.**"
4.  **CTA 버튼:** (일단 비활성화됨). 사용자가 '동의하기' 체크박스에 상호작용해야만 활성화됩니다.

### 🔗 섹션 3: 최종 Flow Path 시퀀스 (개발팀 참고용)
1.  **Initial State:** Loss Scorecard는 정상 작동 중.
2.  **Event Trigger:** Webhook Failure (Backend Error).
3.  **Transition (T+0s):** Loss Scorecard의 CSS가 `#CC3333`로 즉시 변경, 깜빡임 애니메이션 시작.
4.  **Transition (T+0.5s):** 전 화면에 Modal Overlay (`z-index: 1000`)가 나타나고, 사용자의 상호작용(스크롤/클릭)이 완전히 차단됨.
5.  **Final State:** Disclaimer Gate 활성화. 동의 체크박스(`<input type="checkbox" required>`)와 '손실 방지 및 재확인 요청' 버튼만 유효함.

---