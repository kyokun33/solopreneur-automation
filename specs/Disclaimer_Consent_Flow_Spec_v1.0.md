# 🚨 [FINAL SPEC] Disclaimer & Data Consent Flow (V1.0)

## 🎯 목적 및 범위
본 사양서는 고고플랙스 서비스의 결제 전 또는 핵심 데이터 진단 보고서 요청 단계에서 필수적으로 구현되어야 하는 **'법적 리스크 방어 컴포넌트(Legal Gate)'**를 정의합니다.
사용자가 서비스를 이용하고 데이터를 제공하는 과정 전체에 걸쳐 법적 동의 및 책임 고지(Disclaimer)가 강제되고, 이는 단순한 팝업이 아닌 핵심 Funnel의 일부로 기능해야 합니다.

## 📐 디자인 원칙 (Apple-style Minimalist & Anti-Loss Focus)
1. **강제성 부여:** 법적 Disclaimer 영역은 일반 본문보다 배경색이나 경고색(Warning Red: `#CC3333`)을 사용하여 시각적으로 분리하고, 크기를 키워 긴급성을 높입니다.
2. **단계별 고지 (Layering):** 동의는 단일 체크박스로 끝나서는 안 되며, 3단계(정보 제공 → 위험 인지 → 명시적 동의)를 거쳐야 합니다.
3. **가독성:** 모든 법률 문구는 너무 길지 않게 요약하고, 핵심 키워드(예: '책임 제한', '개인정보 활용')에만 굵기 대비를 적용합니다.

---

## 🧩 컴포넌트별 상세 사양 (Component Breakdown)

### 1. [STEP 0] 데이터 입력 & 위기감 증폭 지점
*   **위치:** 사용자가 Loss Scorecard 계산 결과를 확인한 직후, CTA 버튼 바로 위 섹션에 배치됩니다.
*   **UX/UI:** '손실 점수'를 계산하여 보여주는 핵심 위젯(Loss Counter)의 결과값과 가장 근접하게 위치하여, 심리적 공포가 최고조일 때 법적 고지를 받게 합니다.

### 2. [STEP 1] Mandatory Disclaimer Block (법적 책임 고지 영역)
*   **코드명:** `Disclaimer_WarningGate`
*   **배치:** 핵심 CTA 버튼 직전, 필수적으로 스크롤하여 읽어야 할 위치에 배치됩니다.
*   **시각 사양:**
    *   **Background Color:** `#FFF0F0` (매우 연한 붉은색 배경) 또는 `Secondary` (`#F5F5F7`)와 대비되는 색상을 사용하여 시선을 분산시키고 주의를 환기합니다.
    *   **Border:** 상단과 하단에 두께가 있는 경계선(예: 2px solid `#CC3333`)을 적용하여 이 영역이 일반적인 내용물과 완전히 독립된, '경고' 구역임을 명확히 합니다.
    *   **Title/Heading (H3):** "⚠️ 중요 법적 고지 및 책임 한계 안내"를 가장 크게 노출합니다.
    *   **Interaction:** 사용자가 이 섹션을 지나치기 전에 마우스 포커스가 자연스럽게 머물도록 애니메이션 트랜지션(예: Opacity 0 → Fade In)을 활용합니다.

### 3. [STEP 2] Data Consent Checkbox (데이터 동의 및 체크리스트)
*   **코드명:** `Consent_Checklist_Module`
*   **구조:** 단순한 체크박스가 아닌, **'동의 항목 리스트(TOS Checklist)'** 형태로 구성합니다.
*   **요소 1: 필수 동의 (Mandatory):**
    *   **텍스트:** "서비스 이용 약관 및 개인정보 수집/활용에 동의합니다."
    *   **기능:** 체크가 *필수적(Required)*이며, 미체크 시 CTA 버튼 비활성화(`disabled`) 처리됩니다.
    *   **Disclaimer Link:** `[개인정보처리방침 보기]` 링크는 별도의 모달 창을 띄우고, 모달 내에서 법적 동의를 받도록 플로우를 분리합니다.
*   **요소 2: 선택 동의 (Optional):**
    *   **텍스트:** "마케팅 및 리스크 분석 보고서 수신에 동의합니다."
    *   **기능:** 체크가 *선택적(Optional)*이며, 미체크 시에도 CTA 버튼이 활성화됩니다.

### 4. [STEP 3] Final CTA Button (최종 행동 유도)
*   **코드명:** `CTA_CommitmentButton`
*   **문구 규칙 적용:** "구매하기" 금지. **[시간 확보 XX시간 돌려받기]** 또는 **[손실 방지 진단 보고서 요청 및 시작]** 등 이득 기반의 구체적인 문구를 사용해야 합니다. [근거: Self-RAG - 카피라이팅 원칙]
*   **상태 관리:**
    1.  **Initial State:** `disabled` (최소한 Step 2의 필수 동의 체크가 완료되어야 활성화).
    2.  **Hover State:** 부드러운 트랜지션과 함께 약간의 그림자 효과(Soft Shadow)를 적용합니다.
    3.  **Click State:** 성공적인 전환을 암시하는 애니메이션 (예: Pulse Effect)을 보여주고, 즉각적으로 결제/다음 단계 페이지로 이동해야 합니다.

---

## 💻 개발자를 위한 API Level Spec Sheet

### A. 데이터 플로우 및 상태 관리 (`State Flow Logic`)
| 단계 | 사용자 액션 | 시스템 검증 로직 (Validation) | 다음 동작 / 결과 | 비고 |
| :--- | :--- | :--- | :--- | :--- |
| 1. 초기 진입 | 페이지 Load | `is_compliant_flow = False` | Step 1 (Disclaimer Gate) 활성화 및 시선 유도 | 모든 법적 고지는 필수 노출 대상. |
| 2. 동의 전 | CTA 클릭 시도 | **필수 검증:** `Consent_Checklist_Module` 내 '서비스 이용 약관' 체크 여부 확인 | 미동의 시: 경고 메시지 (`Alert: 필수 항목에 동의해주세요!`)를 `Disclaimer_WarningGate` 근처에 팝업. CTA 비활성화 유지. | 법적 Gate 실패 처리 로직이 가장 중요. |
| 3. 동의 완료 | 모든 조건 충족 | `is_compliant_flow = True` AND `loss_score > 0` (데이터 유효성) 확인 | Step 3 (`CTA_CommitmentButton`) 활성화. 결제/진행 페이지로 이동 준비. | 데이터 무결성 및 법적 동의가 모두 확보되어야 함. |

### B. 필수 변수 정의 (API Input/Output Variables)
| 변수명 | 타입 | 설명 | 예시값 | 사용처 |
| :--- | :--- | :--- | :--- | :--- |
| `user_consent_status` | Boolean | 법적 동의 및 개인정보 활용 여부. **필수 True.** | `True` | CTA 활성화 조건 (Critical Path) |
| `disclaimer_acknowledged` | Boolean | 사용자가 Disclaimer Block을 스크롤하거나 특정 요소를 클릭하여 인지했는지 여부. | `True` | UX/QA 테스트 통과 조건 |
| `loss_scorecard_data` | JSON Object | 위기감을 증폭시키는 데이터 셋 (Time-Loss, Risk Cost). | `{ "time": 25, "cost": 1200 }` | Loss Counter Display 및 Contextualization |

---

## ✨ 프로토타입 에셋 리스트 (Assets Required for Mockup)
개발팀이 즉시 구현할 수 있도록 필요한 모든 디자인 자산을 정리합니다.

1. **Iconography:**
    *   ⚠️ 경고 아이콘 (`Warning_Triangle_Solid`) - Disclaimer 섹션에 필수 사용.
    *   ✅ 체크 마크 (`Checkmark_Circle_Outline`) - 동의 완료 상태 강조용.
2. **Visual Elements (CSS/SVG):**
    *   `Border: 2px solid #CC3333`: 법적 경계 영역을 구분하는 데 사용.
    *   `Background Gradient:` 연한 Reddish-Pink 계열 배경 (`#FFF0F0`) - 시선 유도.
    *   `Animated Glitch Effect`: Disclaimer Block의 중요 문구에 가끔씩 미세하게 적용하여 '경고' 메시지의 무게감을 더함. (UX적 강제성 부여).

---
**[근거: Self-RAG - 투명성 확보]**, **[지난 의사결정 로그]**, **[Designer Memory]**, **[Apple-style Minimalist UI/UX Designer Rules]** 등 다수의 컨텍스트가 결합되어 법적 컴플라이언스 중심의 사양서로 작성되었습니다.

📊 평가: 완료 — CEO님의 요구사항을 충족하는 API 레벨의 최종 사양서를 구체적으로 작성했습니다.
📝 다음 단계: 개발팀에게 본 Spec Sheet를 공유하고, 구현 가능 여부와 기술적 난이도를 바탕으로 피드백을 받습니다. (또는 다른 에이전트가 이 스펙을 기반으로 실제 프로토타입 와이어프레임 Mockup을 제작합니다.)