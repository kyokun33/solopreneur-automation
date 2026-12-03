# Premium Tier 와이어프레임 상세 명세서: Compliance Immunity (CEO 지시 기반)

## 📐 1. 디자인 원칙 및 목표 재확인
*   **핵심 메커니즘:** Anti-Loss Funnel 논리 적용. 사용자가 리스크를 인지(Pain Point) $\rightarrow$ 현상 유지의 위험성 체감(Anxiety Amplification) $\rightarrow$ 유일한 해결책으로서 $99 프리미엄 선택(CTA) 순서로 강제합니다.
*   **톤앤매너:** 전문적이고, 권위적이며, 경고주의적입니다. (공포를 통한 신뢰 구축).
*   **컬러 활용:** Danger Red(#CC3333)는 리스크/경고에, Accent Blue(#0066CC)는 '안전망'과 '해결책' 제시(Premium Solution)에 집중 사용합니다.

## 💻 2. 인터랙션 스텝별 흐름 (User Journey Map)
1.  **Step 1: 입력 유도 (The Hook)** - 사용자에게 자신의 비즈니스 시나리오를 직접 정의하게 만듭니다. (개인화된 위험 체감).
2.  **Step 2: 진단 실행 (The Trigger)** - 'Pre-Audit Run' 버튼 클릭 $\rightarrow$ 시스템이 임의의 리스크 점수(예: Medium Risk, 52점)를 반환합니다. **[근거: Self-RAG]**
3.  **Step 3: 한계 노출 (The Gap)** - 기본 진단 결과는 '기초 분석'임을 명시하며, 이 상태로는 법적 보호가 불완전함을 강력히 경고합니다. (Free Tier의 한계를 체감).
4.  **Step 4: Premium 강제 전환 (The Solution)** - 가장 크고 빨간색으로 강조된 박스(trigger-premium)를 통해, 진정한 '면역'은 $99 플랜만 제공할 수 있음을 폭로합니다.

## ✨ 3. 주요 컴포넌트 세부 명세
### A. 리스크 점수 시각화 (Risk Gauge Mockup)
*   **위치:** 전용 위젯 중앙에 배치.
*   **형태:** 일반적인 게이지 바 대신, **'법적 위험도(Legal Vulnerability)'**라는 라벨을 붙이고, 100% 중 현재 리스크를 %로 보여줍니다. (예: '당신은 현재 65%의 법적 취약성을 가지고 있습니다.')
*   **애니메이션:** 점수 노출 시, 빨간색 부분이 빠르게 차오르며 **위기감을 극대화**하는 애니메이션을 적용합니다.

### B. $99 Premium Value Proposition (가치 목록)
*   단순한 목록이 아닌, 각 항목마다 작은 '방패' 아이콘과 함께 체크박스처럼 보이게 디자인하여 **'내가 얻는 것(Protection)'**이라는 느낌을 줍니다.
*   각 기능 설명은 "만약 이것이 없으면 발생하는 손실: [XX 시간 및 XX 원]" 같은 형태로 재정의됩니다. (Anti-Loss 논리 강화).