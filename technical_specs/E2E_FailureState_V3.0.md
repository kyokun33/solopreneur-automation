# 🚨 E2E 실패 상태(Failure State) 시뮬레이션 및 통합 테스트 명세서 v3.0 (최종 확정)

**목표:** 모든 사용자 트랜잭션 실패를 단순 오류로 처리하지 않고, 법적/시스템적 불안감(Systemic Anxiety)을 극대화하여 수익화 Funnel의 진입점으로 강제 전환한다.

## 1. 핵심 컴포넌트 및 컬러 매핑
| 컴포넌트 | 역할 | 주요 색상 (HEX) | 애니메이션 로직 | 근거 |
| :--- | :--- | :--- | :--- | :--- |
| **Loss Counter** | 손실액 시각화 (`Time*Value`) | `#CC3333` (Warning Red) | `flashing-widget` 적용 가능. | Self-RAG / Anti-Loss Funnel |
| **Legal Gate Widget** | 법적 동의 강제 유도 | 배경: `rgba(204, 51, 51, 0.1)`<br>경고: `#CC3333` | `legal-gate-overlay` 오버레이 및 팝업. | 지난 의사결정 로그 |
| **Failure Display** | API 실패 응답 시점 | 배경: 반투명 레드 오버레이<br>메시지: `#CC3333` | `failure-message` 클래스 적용 (깜빡임). | CEO 지시 / E2E 테스트 |

## 2. 사용자 여정(Funnel)별 강제 실패 시나리오
모든 트랜잭션 흐름은 다음의 순서로 에러를 발생시키고 정보를 노출해야 합니다.

1.  **[Trigger]** 사용자가 유료 기능에 접근 시도 (API Call).
2.  **[Backend Failure]** API가 법적/기술적 조건 미달 오류(403 Forbidden)를 반환한다.
3.  **[Frontend Response - Step 1: Warning Overlay]** 화면 전체에 `legal-gate-overlay` 오버레이 발생 (CSS 참조).
    *   메시지: "🚨 트랜잭션 실패: 법적 동의(Legal Consent)가 확보되지 않았습니다."
4.  **[Frontend Response - Step 2: Loss Visualization]** 사용자가 손실 데이터를 즉시 인지하도록 `Loss Counter`를 화면 중앙에 강제 배치하고, 값이 실시간으로 깜빡이게 한다 (`flashing-widget`).
5.  **[Final CTA]** 오버레이 하단에 '법적 동의 확보하기' 버튼을 배치하며, 이 행동만이 유일한 성공 경로로 제시되어야 한다.

## 3. 구현 체크리스트 (개발팀용)
*   ✅ **API 연동**: 모든 트랜잭션 실패 시 `Failure State` 모달 호출 필수.
*   ✅ **CSS 적용**: 경고 깜빡임 애니메이션(`flash-warning`)이 반드시 작동하는지 E2E 테스트로 검증.
*   ✅ **모바일 최적화**: Legal Gate 오버레이가 모든 해상도에서 뷰포트를 완전히 가리고, 스크롤을 막는지 확인.