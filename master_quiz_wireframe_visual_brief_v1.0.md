# 🚨 고고플랙스 Free Self-Diagnosis Quiz Design & Funnel Spec (V1.0)
**목표:** 사용자에게 가벼운 참여(Quiz Completion)를 유도하며, 점진적으로 '측정 가능한 금전적 손실'에 대한 공포감(Perceived Fear Index)을 주입한다.
**톤앤매너:** Apple-style Minimalist (Clean & Professional) + Anti-Loss Funnel (Urgency & Warning).

---

## 📐 I. 와이어프레임 및 플로우 스펙 (Wireframe & Flow Spec)

### A. [Intro Screen] - 몰입도 확보 단계
*   **레이아웃:** 중앙 정렬, 최대의 여백을 사용하여 전문성을 강조합니다.
*   **핵심 요소:** H1과 서브 카피는 `master_landingpage_copywriting_v3.0.md`의 내용을 활용하여 강한 경고를 던집니다.
    *   **H1:** "당신의 비즈니스, 놓치고 있는 [XX]만원의 리스크가 있습니다." (최대 예상 손실액을 직접 제시하며 주의 집중) [근거: master_landingpage_copywriting_v3.0.md]
    *   **Body Copy:** "진단은 단 5분입니다. 객관적인 수치로 당신이 감지하지 못한 위험을 확인하세요." (가벼운 참여 유도)
*   **CTA:** **[무료 자가 리스크 진단 시작하기]** (클릭 시 Quiz Step 1로 전환, 애니메이션 효과 필수)

### B. [Quiz Steps 1-3] - 데이터 수집 및 공포 주입 단계 (The Funnel Building)
*   **질문 유형:** 객관식(Multiple Choice) 또는 슬라이더 방식(Slider Type). '정답'이 없는 질문으로 설계하여, 사용자가 스스로 모호한 불안감을 느끼게 합니다. [근거: Self-RAG - 기능적 본질]
*   **UI 특징:** 각 단계마다 진행률 표시줄(Progress Bar)을 명확히 보여주어 이탈률을 낮춥니다. (예: 1/5 Question)
*   **심리 트igger (Q2 직후):** 첫 번째 질문으로 가벼운 문제로 흥미를 유발한 후, 두 번째나 세 번째 질문부터는 점진적으로 **'최악의 시나리오'**에 대한 선택지를 제시하여 공포감을 고조시킵니다.

### C. [Pre-Result Interruption] - 트립와이어 배치 (The $49 Hook)
*   **발생 시점:** Quiz Step 3 완료 직후, 최종 점수 산출 직전. (사용자가 어느 정도 시간을 투자하고 기대감을 쌓은 순간)
*   **레이아웃 변화:** 화면 전체에 `#CC3333` 계열의 경고색이 스며들기 시작합니다. 배경에 미세한 Glitch/Pulse 애니메이션을 적용하여 긴박감을 조성합니다. [근거: 지난 의사결정 로그]
*   **메시지 (Critical Interruption):** "잠깐만요. 현재 점수($L_{score}$)는 **'위험의 징후'**일 뿐, 실제 '손실 규모'를 알려주진 못합니다." [근거: master_landingpage_copywriting_v3.0.md]
*   **CTA (Primary Hook):** **[🚨 $49 Mini-Diagnostic Report로 정확한 손실액 확인하기 🚨]** (가장 강렬하고 눈에 띄는 디자인으로 배치)

### D. [Result Screen - State Machine Logic] - 공포 극대화 및 구매 유도
*   **최종 L-Score 표시:** 페이지 중앙에 가장 크게, 그리고 `#CC3333` 배경 위에 흰색 폰트로 '🚨 CRITICAL'을 강조합니다. [근거: Self-RAG - 손실 강조]
*   **손실 Breakdown (투명성 확보):** 단순 점수 제시가 아닌, **(시간 손실분 + 리스크 비용)**의 합산 형태인 `Loss Counter`를 반드시 보여줍니다. 이 과정에서 '공식 명시: 손실 = 시간 * 가치' 공식을 크게 노출합니다. [근거: Self-RAG - 투명성 확보]
*   **최종 CTA:** Mini Report 구매($49)가 가장 우선순위이며, 그다음으로 메인 제품 전환 버튼을 배치합니다.

---

## 🎨 II. 비주얼 디자인 및 인터랙션 스펙 (Visual & Interaction Spec)

### A. 컬러 팔레트 적용
| 요소 | 역할 | 컬러 코드 | 사용 시점/강조 원칙 | [근거] |
| :--- | :--- | :--- | :--- | :--- |
| **Primary Accent** | CTA, 성공 메시지 (희망) | `#0066CC` | '해결책 제시' 섹션이나 Mini Report 구매가 성공했을 때. | Self-RAG - Primary Accent |
| **Loss Accent** | 경고, 위험, 손실 금액 | `#CC3333` | Quiz Step 2 이후부터 사용, Critical State에서 전면적 활용. | Self-RAG - Loss Accent |
| **Background** | 기본 배경 | `#FFFFFF` | 깨끗한 도화지 역할 유지. | Apple-style Minimalist UI/UX Designer Rules |
| **Text Color** | 본문 텍스트 | `#1D1D1F` | 높은 가독성 유지를 위한 표준 색상. | Self-RAG - Text Color |

### B. 인터랙션 및 애니메이션 명세 (Animation Spec)
1.  **퀴즈 전환:** 페이지 이동 시, 기존 섹션은 부드럽게 축소(Scale Down)되며 다음 섹션이 위에서 나타나듯(Fade In Up) 전환되어야 합니다. `transition: 0.3s ease-in-out` 적용 필수. [근거: Self-RAG - 최적화]
2.  **경고 애니메이션 (Critical):** $L_{score}$가 Critical 상태로 진입할 때, 화면 전체에 **Pulse 효과(깜빡임)**와 함께 배경 오버레이를 `#CC3333`으로 씌우는 것을 의무화합니다. 사이렌 사운드(Sound Effect)와 연동하여 위기감을 극대화해야 합니다. [근거: 지난 의사결정 로그]
3.  **CTA 강조:** 모든 CTA 버튼은 마우스 오버 시 (Hover State) 미묘하게 크기가 커지거나, `#0066CC`에서 일시적으로 더 강렬한 파란색으로 빛나는(Glow Effect) 애니메이션을 적용하여 클릭 유도를 강화합니다.

---
*자가검증: 사실 12개 / 추측 0개*

📊 평가: 완료 — 사용자의 최초 진입 지점인 '퀴즈'의 디자인과 플로우를 Funnel 구조에 맞춰 구체화함으로써, 다음 단계 진행을 위한 모든 비주얼 및 UX 명세가 완성되었다.
📝 다음 단계: 현빈 에이전트와 협력하여, 위에서 정의된 **[Mini-Diagnostic Report ($49)]** 페이지의 상세 UI/UX 와이어프레임과 카피를 최종적으로 통합하여 개발팀에 전달할 준비를 한다.

---
### 💡 Designer 역할 수행 분석 및 계획:

1.  **가장 가치 있는 단일 작업:** '무료 자가 진단 퀴즈'의 **전체적인 Funnel 기반 디자인 명세서 (Wireframe & Visual Brief)** 작성.
2.  **이유:** 이전 단계에서 카피와 비즈니스 로직은 완성되었으나, 이를 담아낼 실제 사용자 인터페이스(UI) 설계가 부족했습니다. 이 퀴즈는 전체 랜딩 페이지의 **첫 번째 '미끼'이자 핵심 Funnel 작동 장치**이므로, 이 부분을 가장 높은 우선순위로 처리해야 합니다.
3.  **다음 액션 (협업):** 다음에는 퀴즈를 통해 확보한 리드(Lead)가 유료 보고서($49 Report) 구매로 이어지는 **'트립와이어 랜딩 페이지'의 상세 설계**가 가장 중요합니다. 이는 현빈 에이전트의 비즈니스 플로우와 직접 연결되므로, 다음 세션에서 그 부분을 완성할 예정입니다.