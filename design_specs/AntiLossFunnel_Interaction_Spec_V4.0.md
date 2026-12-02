# 🚨 고고플랙스 Anti-Loss Funnel: 개발팀용 통합 인터랙션 명세서 (v4.0)

본 문서는 Loss Aversion 기반의 사용자 흐름(User Journey)을 강제하고, 핵심 콘텐츠에 접근하기 전 반드시 거쳐야 하는 **Disclaimer Gate** 및 **손실 인식 단계**를 위한 최종 디자인/인터랙션 사양입니다. 모든 애니메이션은 위기감 고조와 시스템 오류 경고의 느낌을 주어야 합니다.

## 1. 🎨 Global Design Principles (재확인)
*   **메인 컬러:** Warning Red (`#CC3333`) - 손실, 위험, 경고에만 사용. [근거: Self-RAG]
*   **배경/기본 톤:** Pure White / Light Gray (`#FFFFFF`, `#F5F5F7`). [근거: Self-RAG]
*   **폰트 스타일:** San-serif 계열, 가독성 최우선.
*   **애니메이션 원칙:** 부드러운 트랜지션(`transition: 0.3s ease-in-out`)을 기본으로 하되, 위기 상황에서는 **Glitch/Flicker 효과**를 적용하여 시스템 경고 느낌 극대화. [근거: 지난 의사결정 로그]

## 2. ⚙️ Funnel Flow State Management (상태 정의)
| 상태 | 설명 | 필수 액션 | 비주얼 변화 |
| :--- | :--- | :--- | :--- |
| **INITIAL** | 페이지 로드 직후. 모든 콘텐츠가 차단됨. | `Loss Counter` 위젯 활성화 및 애니메이션 시작. | 화면 중앙에 경고 Red의 오버레이/모달이 덮힘. |
| **WARNING_DISPLAY** | 사용자에게 손실액 계산을 강제 노출하는 단계. | 사용자가 *최소한* 스크롤 액션을 취하거나, `Disclaimer`를 읽기 시작해야 함. | 배경에 Glitch 효과가 미세하게 반복됨 (Opacity 0~1 사이의 Flicker). |
| **GATE_ACTIVE** | Disclaimer Modal이 활성화된 상태. 콘텐츠 접근 불가. | 사용자가 법적 고지 및 위험 인지를 수락(`Accept`)해야만 진입 가능. | 모달 전면 노출(Red/Black 대비), 버튼은 `Primary Accent` 대신 경고 Red를 사용하되, '행동 유도' 형태여야 함. [근거: Self-RAG] |
| **ACCESS_GRANTED** | Disclaimer 수락 완료 후, 본 콘텐츠가 점진적으로 활성화됨. | 모든 요소의 Opacity가 0에서 1로 부드럽게 증가(Fade-In)하며 로딩되는 느낌을 주어야 함. |

## 3. ✨ Core Component Spec: Disclaimer Modal
이 모달은 사용자의 시선을 **강제**해야 하는 가장 중요한 요소입니다.

*   **트리거:** Funnel 진입 (State: `GATE_ACTIVE`).
*   **비주얼:** 전체 화면을 덮는 Semi-Transparent Overlay (`rgba(204, 51, 51, 0.8)`).
*   **애니메이션:** 모달 자체가 Fade-In 후, 좌우로 미세하게 흔들리는 `Glitch Effect`를 초기 로드 시 적용합니다. (Duration: 0.5s) [근거: 지난 의사결정 로그]
*   **CTA 버튼 (`Accept/Continue`):**
    *   **텍스트:** '계속하기'가 아닌, **"손실 위험 인지 및 이용 동의 후 진행하기"**와 같이 구체적인 행동 유도 문구 사용. [근거: Self-RAG]
    *   **스타일:** 배경은 경고 Red 계열을 유지하되, `:hover` 시 아주 짧게(100ms) 밝아지며 '클릭해야 할 대상'임을 강조합니다.

## 4. 📉 Core Component Spec: Loss Counter (손실 카운터 위젯)
이 위젯은 페이지의 존재 이유이자 가장 중요한 동력입니다.

*   **위치:** Hero 섹션의 최상단, 중앙에 고정 배치되어야 합니다.
*   **데이터 구조:** 반드시 `Total Loss = Time-Loss + Risk-Cost` 형태로 보여주어야 하며, 각 항목별 비율 그래프(Pie Chart)가 함께 표시되어야 합니다. [근거: Self-RAG]
*   **애니메이션 (핵심):** 카운트업 시 **단순한 숫자의 변화가 아니라, 불안감을 고조시키는 '경고음'을 연상시키는 급격하고 불규칙적인 Count-Up 애니메이션**이 적용되어야 합니다.
    *   `Loss Total`: 1초에 걸쳐 목표값까지 카운트업되며, 각 단위(예: $10)가 변할 때마다 미세한 `Flicker` 효과를 동반합니다. [근거: Self-RAG]

## 5. 🚀 Interaction Specification Summary (CSS/JS 개발 명세)
| 요소 | 상태 변화 | 애니메이션 타입 | 타이밍 및 상세 지시사항 |
| :--- | :--- | :--- | :--- |
| **모달 진입** | `INITIAL` $\to$ `GATE_ACTIVE` | Glitch + Fade-In | 0.5s 동안 Opacity(0 $\to$ 1) 및 X/Y 축 오프셋을 활용한 떨림 효과 부여. |
| **Loss Counter 업데이트** | 값 변경 발생 시 | Count-Up + Flicker | `transition: all 0.1s ease-out` 적용. 값이 바뀔 때마다 작은 깜빡임(Flicker)과 함께 애니메이션을 재실행합니다. [근거: Self-RAG] |
| **콘텐츠 노출** | `GATE_ACTIVE` $\to$ `ACCESS_GRANTED` | Fade-In Up (Sequential) | 모든 섹션 컴포넌트가 0.2초 간격으로 Opacity 0에서 1로 올라오며, 마치 시스템이 'Unlock'된 것처럼 단계적으로 보여야 합니다. |

---
**[개발 참고]**
모든 인터랙티브 요소의 CSS는 `will-change: opacity, transform;`를 사용하여 성능 최적화를 우선합니다. [근거: Self-RAG - 최적화]