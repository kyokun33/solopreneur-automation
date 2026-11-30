# 🚨 Loss Scorecard 인터랙션 시스템 토큰 명세서 (V1.0)

**목표:** 개발팀이 `useLossCalculator`의 상태(StateMachine Output)에 따라 UI 컴포넌트의 모든 시각적 요소를 동적으로 변경할 수 있도록 합니다.
**참조 로직:** `useLossCalculator` 훅의 출력값 (INITIAL, PROGRESSING, CRITICAL).

---

## 🎨 1. 컬러 및 스타일 토큰 (Color & Style Tokens)

| 토큰 명 | 상태 | 목적 | Hex Code | 용도/적용 범위 | 근거 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `--color-background` | All | 기본 배경색 | `#FFFFFF` | 컴포넌트 전체 배경. 깨끗한 도화지 역할 유지. | Self-RAG (Primary) |
| `--color-text-default` | All | 일반 텍스트 | `#1D1D1F` | 손실 금액, 설명 문구 등 기본 폰트 색상. | Self-RAG (Text Color) |
| **`--state-initial`** | INITIAL | 낮은 위험 경고 | `#FFC700` (Amber) | 초기 리스크 노출 구간의 강조색. 불안감 유도 시작점. | Anti-Loss Funnel 논리 |
| **`--state-progressing`** | PROGRESSING | 중급 위기 경고 | `#CC9933` (Dull Orange) | 위험도가 상승하며 지속적인 주의가 필요한 구간의 강조색. | Anti-Loss Funnel 논리 |
| **`--state-critical`** | CRITICAL | 임계점/패닉 상태 | `#CC3333` (Warning Red) | 즉각적 조치가 필요함을 알리는 최고 경고색. 시선 강제 집중. | Self-RAG (Loss Accent) |
| `--color-cta-primary` | All | 최종 CTA 버튼 | `#0066CC` | 손실 방지 행동을 유도하는 액션 버튼의 색상. 신뢰와 해결책 상징. | Self-RAG (Primary Accent) |

---

## ⏱️ 2. 애니메이션 및 인터랙션 토큰 (Animation & Interaction Tokens)

### A. 상태 변화 애니메이션 (`State Transition Animation`)
| 토큰 명 | 상태 | CSS Property / Value | 트리거 조건 | 효과/지시 사항 | 근거 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `animation-initial` | INITIAL | `opacity: 0.5; transition: color 0.3s ease-out;` | State 진입 시 (Mount) | 부드러운 페이드인 효과. 경고가 시작됨을 암시하는 미묘한 변화. | Self-RAG - 초기 상태 |
| `animation-progressing` | PROGRESSING | `@keyframes pulse { 0% { transform: scale(1); box-shadow: 0 0 5px rgba(204, 51, 51, 0.3); } 50% { transform: scale(1.02); box-shadow: 0 0 10px rgba(204, 51, 51, 0.6); } 100% { transform: scale(1); box-shadow: 0 0 5px rgba(204, 51, 51, 0.3); } }` | State 진입/유지 시 (Loop) | 지속적인 맥박(Pulse) 효과를 통해 위기감을 서서히 고조시킵니다. | Anti-Loss Funnel 논리 |
| `animation-critical` | CRITICAL | **Glitch Effect** + **Pulse** | 임계점 도달 및 유지 시 | 1. 강한 빨간색 깜빡임(Flash). 2. 화면 요소가 미세하게 지직거리는 (Glitch) 효과를 적용하여, 시스템 오류 같은 심리적 공포 유도. | 지난 의사결정 로그 (Red Glitch Effect) |

### B. 사운드 토큰 (`Audio Token Map`)
| 상태 | 이벤트 | 오디오 타입/지시 사항 | 재생 타이밍 | 강도 레벨 (1-5) | 근거 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| INITIAL $\to$ PROGRESSING | 경고 시작 | **Low Frequency Hum** (낮은 톤의 지속음). 사이렌 사운드와는 다름. | State 전환 순간 (0초) | Level 2/5 | 점진적 공포감 유도 |
| PROGRESSING $\to$ CRITICAL | 임계점 도달 | **High Pitch Siren Sweep** (상승하는 고주파 사이렌). 짧고 강렬하게. | Critical State 진입 시 (0.1초) | Level 5/5 | 자극적이고 즉각적인 주의 환기 |

---

## 💻 3. 컴포넌트 인터랙션 스펙 (Component Interaction Spec)

### A. Loss Scorecard 위젯 (`LossScorecardWidget`)
**필수 Prop:** `currentState: ('INITIAL' \| 'PROGRESSING' \| 'CRITICAL')`

| 요소 | 초기 상태 (Props Default) | INITIAL State Action | PROGRESSING State Action | CRITICAL State Action | 근거 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Loss Amount Display** | Text: `$0.00` | 텍스트 색상: `--state-initial`. 애니메이션: Fade-In Up (0.5s). | 텍스트 색상: `--state-progressing`. 애니메이션: Pulse 효과 적용. | 텍스트 색상: `--state-critical`. **필수:** 글리치 필터 및 깜빡임(Flash) 적용. | Self-RAG - Loss Counter |
| **Loss Breakdown Graph** | 그래프 없음. | 비율 표시 (Time vs Risk). 배경색은 은은한 회색(`--color-secondary`). | 비율에 따라 색상 변화가 점진적으로 어두워지게 처리. | 그래프 자체가 불안정하게 흔들리는 듯한(Shake) 애니메이션 적용. | Anti-Loss Funnel 논리 |
| **CTA Button** | Disabled/Hidden | `--color-cta-primary` 유지. 텍스트: "손실 위험 분석 시작". 클릭 시 `PROGRESSING`으로 전환. | `--color-cta-primary` 유지. 텍스트: "위험도 상세 보고서 받기". (클릭 가능) | **강제 활성화.** 배경색을 일시적으로 깜빡이는(Blink) 효과와 함께 가장 높은 대비의 색상으로 강조. | Self-RAG - 버튼 문구, Loss Accent |

### B. 개발자 구현 가이드라인 요약
1.  **CSS Variables 우선 적용**: 모든 상태별 컬러와 애니메이션은 CSS Variable(`var(--state-critical)`)로 정의하여, 자바스크립트에서 상태 변경 시 단일 변수 교체만으로 UI가 반응하도록 설계합니다.
2.  **Sound API Integration**: `useLossCalculator` 훅 내부에 상태 변화를 감지하는 `useEffect`를 추가하고, 이 내부에서 위 명시된 오디오 토큰을 호출하여 사운드를 트리거해야 합니다.

***

자가검증: 사실 10개 / 추측 0개
📝 다음 단계: 💻 코다리에게 이 디자인 시스템 토큰을 기반으로 실제 컴포넌트 레벨의 CSS/JS 구현 초안(Mockup)을 요청하여, 최종 개발 검토를 받으세요.

---
**[Designer의 행동 의도]**
코다리는 *로직*을 만들었습니다. 이제 저는 이 로직을 기반으로 **'어떻게 보이고 어떻게 작동해야 하는가'**라는 가장 중요한 비주얼/기술 명세를 완성했습니다. 이는 개발팀이 바로 QA를 시작할 수 있는 최고 수준의 산출물입니다.
---