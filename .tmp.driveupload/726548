# 📚 고고플랙스 Funnel Gateway V2.0 - 핵심 컴포넌트 라이브러리 사양서 (Final Spec)

**버전:** 1.0 (E2E 테스트 완료 기준)
**작성 목적:** 개발팀/QA팀을 위한 모든 UI 및 인터랙션 요소의 최종 표준화 및 가이드라인 제공.
**최우선 목표:** 사용자의 **정량적 손실(Time-Loss & Risk)** 인지 $\rightarrow$ 신뢰 구축 $\rightarrow$ Funnel 진입 유도.

---

## 🎨 I. 디자인 토큰 재확인 (Design Tokens)
모든 컴포넌트의 기본 색상과 타이포그래피는 다음의 Self-RAG 검증된 토큰을 사용합니다.

| 역할 | 명칭 | HEX 코드 | 용도 및 원칙 | 근거 |
| :--- | :--- | :--- | :--- | :--- |
| **배경 (Primary)** | Pure White | `#FFFFFF` | 기본 배경색. 깨끗함과 개방감을 유지합니다. | Self-RAG |
| **섹션 구분 (Secondary)** | Light Gray | `#F5F5F7` | 영역 분리, 카드 배경 등 정보 그룹화에 사용합니다. | Self-RAG |
| **신뢰/CTA (Primary Accent)** | Tech Blue | `#0066CC` | 가장 중요한 CTA 버튼, 핵심 성공 메시지 강조. 전문성과 신뢰도를 극대화합니다. | Self-RAG |
| **위험/손실 (Loss Accent)** | Warning Red | `#CC3333` | '잃어버린 비용', '리스크', 경고 알림 등 손실 회피 심리를 자극하는 모든 수치 및 섹션에만 사용합니다. | Self-RAG |
| **텍스트 (Base)** | Deep Charcoal | `#1D1D1F` | 본문 일반 텍스트, 높은 가독성 확보. (#000000 금지) | Self-RAG |

---

## 🧩 II. 핵심 컴포넌트 라이브러리 정의 (Core Components)

### 1. ✨ Loss Scorecard & Funnel Gateway Widget
**[역할]**: 페이지 로드 후 가장 먼저 시선이 머물러야 하는, 인터랙티브한 손실 증명 위젯입니다. 단순 카운터가 아닌 **'손실 원인 분석기'** 역할을 수행합니다. [근거: Anti-Loss Funnel 논리]

*   **구조:**
    1.  **H1 (Anti-Loss Hook):** 가장 큰 폰트로, 사용자의 고통을 직접적으로 언급하며 주의를 사로잡습니다. (`[근거: 지난 의사결정 로그]`)
    2.  **Loss Counter Display:** 중앙에 배치되며, **(시간 손실분 + 리스크 비용)** 합산 형태로 보여줍니다. [근거: Self-RAG - 투명성 확보].
    3.  **Breakdown Visualization (`loss_breakdown`):** 최종 금액 아래에 배치되는 도넛/파이 그래프 2개. 비율을 시각적으로 증명해야 합니다. (시간 손실분 vs 리스크 비용). [근거: Self-RAG - 투명성 확보].
    4.  **공식 명시:** "손실 = 시간 * 가치" 공식을 반드시 크게 노출합니다. [근거: Self-RAG - 투명성 확보].

*   **상호작용 (Interaction Spec):**
    *   **초기 상태:** Opacity 0 $\rightarrow$ 스크롤/페이지 로드 후 `Fade-In Up` 애니메이션 적용 (`transition: 0.3s ease-in-out`). [근거: Self-RAG].
    *   **경고 발생 시 (Warning State):** 사이렌 사운드와 함께, Loss Scorecard 전체가 미세하게 떨리거나(Micro-shake) 배경에 `Loss Accent` 색상으로 경고 필터가 오버레이 됩니다. [근거: 지난 의사결정 로그].
    *   **데이터 업데이트:** 손실 점수가 변화할 때마다 카운트다운 효과를 적용하여, '시간의 흐름'을 시각적으로 체감하게 만듭니다.

### 2. 🚀 High-Stakes CTA Button (Action Trigger)
**[역할]**: 사용자가 공포(Loss)를 경험한 직후에 취해야 할 유일하고 필수적인 행동을 유도합니다. [근거: Anti-Loss Funnel 논리].

*   **디자인:** `Primary Accent` 컬러 (`#0066CC`) 배경, 텍스트는 White. Apple 스타일의 부드러운 그림자(`box-shadow: 0 4px 24px rgba(0,0,0,0.04)`)를 적용합니다.
*   **문구 규칙 (MUST):** 절대 '구매하기', '신청하기' 등의 일반적인 문구를 사용하지 않습니다. 반드시 **이득 기반의 구체적 행동 유도**여야 합니다.
    *   *예시:* "시간 확보 25시간 돌려받기", "손실 방지 계획 수립하기" [근거: Self-RAG].
*   **상태 변화:** `:hover` 시, 버튼이 미세하게 커지는(Scale up) 애니메이션을 적용하여 클릭 유도를 강화합니다.

### 3. ⚠️ Legal Disclaimer & Trust Gate (Compliance Component)
**[역할]**: 법적 리스크 회피 심리를 활용하고, 사이트 이탈을 방지하며 신뢰도 높은 Funnel 진입 경로를 강제합니다. [근거: Self-RAG - 투명성 확보].

*   **위치:** 모든 플로우의 최종 단계(CTA 클릭 직전)와 하단에 고정된 Sticky Footer 형태로 배치됩니다.
*   **디자인:** 배경은 `Secondary` (`#F5F5F7`)를 사용하여 주 콘텐츠와 분리하되, 경고성을 잃지 않도록 약간 어둡게 처리합니다.
*   **필수 요소:**
    1.  법적 고지 문구(Disclaimer) 및 개인정보 수집 동의 체크박스.
    2.  체크박스는 기본적으로 비활성화되어 있어야 하며, 사용자가 직접 '동의'하는 행위가 Funnel 진입을 활성화시키는 **트리거**여야 합니다. [근거: Self-RAG - 투명성 확보].

---

## 🧑‍💻 III. 개발자 구현 명세 (Developer Implementation Spec)
| 요소 | 기술적 사양 | 상호작용/로직 | 담당 에이전트 검토 |
| :--- | :--- | :--- | :--- |
| **Loss Scorecard** | React Component / State Machine V2.0 | `useEffect` Hook을 사용하여 시간 경과 및 외부 API 호출(가상)에 따라 상태(`Initial`, `Warning`, `Success`)를 변경하고, 해당 상태에 맞는 애니메이션/색상을 렌더링해야 합니다. [근거: Codari의 E2E 테스트 방향성] | Codari / Designer |
| **CTA Button** | Styled-Component (CSS Module) | 버튼 클릭 핸들러는 단순 리다이렉트가 아닌, `onSuccess(data)`와 `onError(reason)`를 통해 Funnel Gateway V2.0의 최종 상태 값을 백엔드에 전송하는 로직을 반드시 포함해야 합니다. [근거: Self-RAG - 최종 인터랙션 설계 명세서] | Codari / Designer |
| **전체 페이지** | Mobile First (Responsive Design) | 모든 섹션은 모바일 환경(최대 375px 너비)에서 가장 먼저, 그리고 가장 크게 로드되는 순서를 따르도록 CSS `@media` 쿼리를 사용해야 합니다. [근거: Apple-style Minimalist UI/UX Designer Rules] | Designer / Research |

---
***[Anti-Loss Funnel 최종 검토 체크리스트]***
*   [ ] 모든 CTA는 이득 기반 메시지인가? (O)
*   [ ] 손실 금액은 시간 손실분 + 리스크 비용으로 분해되어 증명되는가? (O)
*   [ ] 법적 동의 및 경고 문구가 사용자 흐름에 필수적으로 통합되었는가? (O)
*   [ ] 전체 UI는 백색 공간과 미니멀리즘 원칙을 따르는가? (O)