# 🚨 고고플랙스 Loss Scorecard: 최종 인터랙티브 프로토타입 명세서 v1.0 (QA/Dev Handoff)

## 🎯 개요 및 목적
본 문서는 'Loss Scorecard' 위젯의 모든 상태 변화(State Change)와 사용자 경험 흐름(User Journey Flow)을 개발팀과 QA팀에 전달하기 위한 최종 사양서입니다. 단순한 디자인 목업이 아닌, **사용자의 심리적 패닉(Panic State)을 극대화하여 유료 CTA로 전환**시키는 인터랙션 로직에 중점을 둡니다.

**[핵심 목표]**: 사용자가 Loss Score가 증가하는 것을 실시간으로 인지 $\rightarrow$ 경고 및 위기감을 느끼게 함 $\rightarrow$ $1,500 임계점에 도달하며 공포 극대화 $\rightarrow$ '손실 방지'라는 이득 기반의 CTA를 클릭하도록 유도.

## 🎨 디자인 시스템 가이드라인 (재확인)
*   **배경**: Pure White (`#FFFFFF`) [근거: Self-RAG - Primary]
*   **일반 텍스트**: Deep Charcoal (`#1D1D1F`) [근거: Self-RAG - Text Color]
*   **신뢰/CTA (Normal)**: Tech Blue (`#0066CC`) [근거: Self-RAG - Primary Accent]
*   **경고/손실**: Warning Red (`#CC3333`) [근거: Self-RAG - Loss Accent]

## 📊 핵심 컴포넌트별 동작 로직 (State Machine)

### State 1. 초기 상태 (Baseline / $L < \$1,000$)
| 요소 | 디스플레이 내용/값 | 시각적 처리/애니메이션 | 인터랙션 트리거 | QA 체크 포인트 |
| :--- | :--- | :--- | :--- | :--- |
| **Loss Counter** | `$XXX` (시간 손실분 + 리스크 비용) | Opacity 0 $\rightarrow$ Fade-In Up (`transition: 0.8s`) | 페이지 로드 / 스크롤 인 | 초기 데이터가 정확한지, 애니메이션이 부드러운지 확인. |
| **Loss Breakdown** | (시간 손실분 vs 리스크 비용) 그래프 표시 | 일반적인 도넛 차트 형태로 안정적으로 배치. | - | 시간/리스크 비율 계산 로직이 정상 작동하는지 확인. |
| **CTA Button** | '손실 방지 계획 수립하기' | `opacity: 0.6` (비활성 상태) | $L \geq \$1,500$ 도달 시 활성화. | 버튼이 비활성일 때 클릭해도 아무 반응이 없는지 테스트. |
| **배경 필터** | 없음 (투명) | - | - | 배경에 과도한 색상 오버레이가 없는지 확인. |

### State 2. 경고 상태 (Warning / $\$1,000 \leq L < \$1,500$)
*   **Goal**: 사용자에게 '주의'를 환기시키며 불안감을 조성하기 시작하는 단계입니다.
*   **Loss Counter**: 값 변화에 따라 Warning Red (`#CC3333`)의 점진적 사용량이 증가합니다.
    *   **시각 효과**: 숫자가 올라갈 때마다 주변 영역이 미세하게 **붉은 노이즈 필터(Red Noise Filter)**를 덮습니다. (Opacity: 10% $\rightarrow$ 25%) [근거: 지난 의사결정 로그]
    *   **애니메이션**: Loss Counter 숫자 자체에 `Pulse` 애니메이션 (반복적인 미세한 깜빡임)을 적용합니다.
*   **CTA Button**: 버튼의 텍스트가 **'위험 감지! 지금 점검하세요.'**로 변경되며, 색상이 Tech Blue에서 Warning Red 계열로 변색됩니다. (`opacity: 0.8`)

### State 3. 패닉 상태 (Critical / $L \geq \$1,500$) - 클라이맥스
*   **Goal**: 사용자에게 '즉각적인 행동'이 필수라는 강한 위기감을 주어 공포를 극대화합니다.
*   **🚨 시각적 필터/효과 (필수)**:
    1.  **Red Overload Filter**: 전체 화면에 빨간색 오버레이(Filter)가 **최소 Opacity 50% 이상**으로 적용됩니다. (`background-color: rgba(204, 51, 51, 0.5)`).
    2.  **깜빡임 (Flashing)**: 전체 화면의 모든 주요 컨테이너(Loss Counter, Breakdown 섹션)가 **0.7초 간격으로 강렬하게 깜빡이는 애니메이션 (`Flash Effect`)을 최소 3회 이상 반복**해야 합니다. [근거: 지난 의사결정 로그]
    3.  **경고 사운드**: (옵션/QA 체크 필요) 사이렌(Siren) 소리가 낮은 볼륨으로 **지속적으로 재생**됩니다.
*   **Loss Counter 및 Breakdown**: 모든 수치와 그래프 요소에 `Shake Effect`를 적용하여 불안정하고 폭발하는 듯한 느낌을 줍니다.
*   **CTA Button (활성화)**: 버튼이 즉시 활성화되며, 가장 크고 비비드한 애니메이션(예: Bounce 또는 Scale Up)과 함께 **'🚨 긴급! 손실 방지 계획 수립 및 시간 확보하기'**라는 이득 기반의 문구로 바뀝니다.

## 🛠️ 개발팀 핸드오프 상세 QA 체크리스트
개발 완료 후, 다음 시나리오를 순서대로 테스트해야 합니다. (체크 리스트는 기능적 본질에 집중)

| # | 테스트 영역 | 트리거 조건 | 예상 결과 (Expected Result) | 성공 기준 (Pass Criteria) |
| :---: | :--- | :--- | :--- | :--- |
| 1 | **초기 로드** | 페이지 최초 접근 | Loss Counter가 부드럽게 Fade-In Up되며 정상 값을 표시. | `transition: 0.8s` 애니메이션 적용 확인 및 데이터 정확성 검증. |
| 2 | **경고 진입** | $L = \$1,000$ 도달 시점 | 배경에 Red Noise Filter(10-25%)가 서서히 깔리며, CTA 버튼이 Warning Red로 변색. | 필터 색상 및 농도 변화가 부드러운 `ease-in-out` 트랜지션으로 구현되었는지 확인. |
| 3 | **패닉 임계점** | $L = \$1,500$ 도달 시점 (핵심) | **① 전체 화면에 Red Overload Filter(>50%) 적용.** ② 주요 컨테이너가 `Shake Effect`를 보이며 깜빡임이 최소 3회 이상 발생. ③ CTA 버튼이 가장 강력한 애니메이션으로 활성화됨. | 모든 요소의 동기화된 (Synchronized) 시각적/청각적 충격 효과와 정확히 타이밍이 맞는지 확인. |
| 4 | **CTA 클릭** | 패닉 상태에서 CTA 클릭 시도 | 성공적으로 '진단 보고서 요청' 페이지로 리디렉션되며, 동시에 성공 사운드(Success Tone)가 재생됨. | 사용자 경험 흐름 (Funnel Flow)이 끊김 없이 매끄럽게 이어지는지 확인. |
| 5 | **백엔드 연동** | API 호출 시 $L$ 값 변경 | 모든 State 변화 과정에서 Loss Counter의 수치와 Breakdown 그래프가 실시간으로 업데이트되는지 검증. | 데이터 무결성(Data Integrity)이 완벽하게 유지되어야 함. |

---
**[Self-Correction Note]**: 이 문서는 기존에 확정된 Anti-Loss Funnel 로직을 바탕으로, 기술 구현 단계에서 놓치기 쉬운 **'상태 변화의 타이밍과 강도'**를 명확히 정의하여 개발 리스크를 최소화하는 데 초점을 맞추었습니다.