# 🚨 고고플랙스 Anti-Loss Funnel: Legal Gate 최종 자산 및 인터랙션 명세 (V2.0)
[최종 승인일: YYYY-MM-DD] | [버전: 2.0]

## 🎯 목적 및 범위
이 문서는 $49 Mini-Diagnostic Report$ 구매 유입 과정에서 필수적으로 구현되어야 하는 **법적 리스크 방어 컴포넌트(Legal Gate)**의 모든 클라이언트 측 인터랙션, 시각적 에셋, 애니메이션을 정의합니다. 이 Spec은 코다리가 구축한 백엔드 API 플로우([근거: specs\Disclaimer_Consent_Flow_Spec_v1.0.md])와 완벽하게 동기화되어야 합니다.

---

## 🎨 1. 디자인 시스템 & 컬러 팔레트 (확정)
*   **Primary Background:** Pure White (`#FFFFFF`)
*   **Secondary Container:** Light Gray (`#F5F5F7`)
*   **Error/Loss Accent:** Warning Red (`#CC3333`) - 법적 경고, 403 메시지에 사용.
*   **Core CTA/Alert Text:** Deep Charcoal (`#1D1D1F`)

## ✨ 2. 핵심 컴포넌트 (Components)
| ID | 명칭 | 역할 및 기능 | 필수 에셋/상태 정의 | 근거 |
| :--- | :--- | :--- | :--- | :--- |
| **C-001** | Legal Gate Modal | 법적 동의 UUID를 요구하는 팝업 모달. | Title, Body Text, [UUID 입력 필드], [동의 체크박스] (필수) | specs\Disclaimer_Consent_Flow_Spec_v1.0.md |
| **C-002** | Failure Modal Wrapper | 법적 동의 누락 시 화면 전체를 덮는 레이어. | 배경색: `rgba(0, 0, 0, 0.7)` (Dim Overlay), Transition: Immediate Opacity change. | CEO 지시사항 / Visual Shock |
| **C-003** | Error Title/Message | '403 Forbidden' 메시지 표시부. | H1 태그 적용. 글자 크기 최대화. 텍스트 색상: Warning Red (`#CC3333`). | Anti-Loss Funnel 논리 / 시각적 위협 |
| **C-004** | Legal Disclaimer Text | 법적 고지 필수 문구. | 폰트 사이즈를 의도적으로 작게, 간격이 넓어 보이도록 설계하여 '읽기 싫은' 느낌 부여 (권위성). | FunnelGateway_V3_0_Spec.md |
| **C-005** | Action CTA Button | 재시도를 유도하는 버튼. | 문구: "손실 방지 및 법적 동의 완료하기" (이득 기반 카피 유지) | 지난 의사결정 로그 / Self-RAG |

## 🎭 3. 인터랙션 & 애니메이션 스펙 (가장 중요)
### A. 성공 흐름 (Success Path - Legal Gate 통과 시)
1.  **진입:** 사용자 입력 $\rightarrow$ 백엔드 API 호출 (UUID 검증).
2.  **피드백:** 로딩 상태(`Loading...`)를 보여주되, 일반적인 스피너 대신 **'시스템이 법적 동의를 확인 중입니다...'**와 같은 문구를 사용하여 시스템 권위를 유지합니다.
3.  **전환:** 1초 이내에 성공적으로 다음 단계로 이동하며, 화면 전환 시 부드러운 `Fade-Out/Fade-In` 트랜지션을 사용합니다.

### B. 실패 흐름 (Failure Path - '403 Forbidden' 발생 시)
이 경로는 사용자에게 **'시스템적 강제 장치에 의해 막혔음'**을 경험시켜 공포감과 의존성을 극대화하는 것이 목표입니다 [근거: 🏢 회사 정체성].

1.  **단계 1: 충격 (Impact):** 백엔드로부터 403 응답 수신 즉시, `C-002` (`Dim Overlay`)가 Opacity 0 $\rightarrow$ 1로 순간적으로 전환됩니다.
2.  **단계 2: 경고 (Warning):** 모달 전체에 **`Shake Animation`**이 적용되고, `C-003`의 '403 Forbidden' 메시지가 Warning Red (`#CC3333`)으로 깜빡이며 표시됩니다.
3.  **단계 3: 강제 설명 (Mandatory Explanation):** 애니메이션 정지 후, `C-001` 모달이 나타나며, 법적 동의 누락의 결과를 **"당신의 데이터는 현재 법적으로 보호받을 수 없습니다."**와 같이 손실로 규정하여 제시합니다.
4.  **단계 4: 재시도 유도 (CTA):** 사용자에게 UUID를 입력할 것을 강제하며, 이 과정을 통해야만 '손실 방지'가 가능하다는 구조적 메시지를 반복 노출합니다.

---
*이 문서는 개발팀의 QA 및 통합 테스트에 사용될 최종 명세서이며, 모든 애니메이션과 상태 변화는 위에 정의된 스펙을 절대적으로 준수해야 합니다.*