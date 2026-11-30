# 고고플랙스 Anti-Loss Funnel 디자인 시스템 사양서 V2.0 (법무/PG 제출용)

## 🎯 프로젝트 개요
*   **목적**: 사용자가 인지하지 못하는 법률적, 재정적 손실(Risk Loss)을 시각적으로 극대화하여 즉각적인 행동 변화를 유도하는 인터랙티브 컴포넌트의 최종 사양.
*   **버전**: 2.0 (Legal & PG Compliance Ready)
*   **대상**: 프론트엔드 개발팀, QA 엔지니어, 법무 검토 담당자

## 🎨 디자인 토큰 팔레트 (CSS Variables Reference)
<!-- 이 섹션은 산출물 II에서 정의한 컬러/타이포 정보를 재확인합니다. -->
:root {
    --color-bg-primary: #FFFFFF; /* 배경 */
    --color-surface-secondary: #F5F5F7; /* 카드/구분선 */
    --color-text-body: #1D1D1F; /* 본문 텍스트 */
    /* 핵심 컬러 정의 */
    --color-accent-loss: #CC3333; /* Critical Loss (손실 강조) */
    --color-accent-primary: #0066CC; /* Primary Action (신뢰/CTA) */
}

## 🧩 컴포넌트별 인터랙션 상세 명세 (Component States)

### 1. Loss Counter Widget (`LossCounter`)
*   **State**: Initial, Calculating, Critical Alert
*   **Animation**: `Fade-In Up` (Initial), `Pulse/Glow` (Critical Alert).
*   **Logic**: 손실 = 시간 * 가치 + 리스크 비용. 이 공식은 페이지 로드 시 하단에 항상 명시되어야 함.

### 2. 경고 배너 (`ComplianceAlertBanner`)
*   **Style**: Background: `--color-bg-primary`. 테두리(Border): `1px solid var(--color-accent-loss)`.
*   **Critical State**: 배경색이 미세하게 어두워지며, 텍스트가 Glitch 효과와 함께 깜빡임 (CSS Keyframe Animation).
*   **Mandatory Element**: 사용자가 이 배너를 인지하는 즉시, 다음 페이지로 이동하기 전에 **'위험 고지 동의 체크박스(Disclaimer Checkbox)'**를 강제로 노출해야 함.

### 3. CTA 버튼 (`LossPreventionButton`)
*   **Copy Requirement**: '구매하기', '확인' 절대 사용 금지. 반드시 이득 기반 문구 사용 (예: "손실 방지 계획 수립하고 [XX] 시간 확보하기"). [근거: Self-RAG - 카피라이팅 원칙]

## ⚙️ QA 및 개발 유의사항
*   **API 통합 지점**: 결제 트랜잭션 실패 시, `payment_gateway_service.py`가 예외를 발생시키면 (코다리 에이전트 영역), 반드시 이 위젯을 활성화시켜 사용자에게 최종 리스크 경고를 띄워야 함.
*   **접근성**: `--color-accent-loss`는 시각 장애 모드(High Contrast Mode)에서도 충분한 대비율(Contrast Ratio)을 확보해야 합니다.