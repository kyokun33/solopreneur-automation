# 📈 고고플랙스 Anti-Loss Funnel KPI 시스템 아키텍처 보고서 (V1.0)

**작성일:** 2026-12-01
**담당 에이전트:** 현빈 (Head of Business)
**목표:** 단순 리드(Lead) 확보를 넘어, 법적 추적 가능성(Traceability)을 핵심 지표로 삼아 시스템의 통제력과 수익성을 극대화한다.

---

## 1. 핵심 KPI 정의: LGA (Legal Gateway Acquisition Rate)

우리의 최종 목표는 **'유효한 법적 동의 UUID를 확보하고, 이를 기반으로 트랜잭션이 강제 완료된 비율'**을 측정하는 것입니다. 이는 단순 전환율(CVR)과는 차원이 다른 '시스템 통제력 지표'입니다.

### 📊 LGA (Legal Gateway Acquisition Rate) 계산식
$$LGA = \frac{\text{총 성공적 트랜잭션 건수} (\text{Valid UUID + } \text{Paid})}{\text{법적 고지 게이트 도달 시도 건수}}$$

*   **분모 (Total Attempts):** 법적 고지(Disclaimer Gate)를 본 모든 사용자 세션.
*   **분자 (Successful Transactions):** 1) 유효한 UUID가 제출되었으며, 2) 시스템이 강제 차단 로직을 우회할 수 없음을 확인하고, 3) 최종 결제를 완료한 트랜잭션 건수.

---

## 2. 대시보드 Mockup 구조 및 필수 지표 (Metrics Definition)

대시보드는 세 가지 계층(Layer)으로 구성되어, 경영진 관점의 '통제력'부터 개발팀의 '기술적 문제점'까지 모두 커버합니다.

### Layer 1: Executive Summary (최상위 통제력 점검)
| 지표 | 측정 단위 | 정의 및 의미 | 목표치/벤치마크 | 시각화 방식 |
| :--- | :--- | :--- | :--- | :--- |
| **LGA** (핵심) | % | 법적 동의를 거쳐 실제 매출로 연결된 비율. (**최우선 모니터링**) | 지속 상승 (Goal > 30%) | 게이지 차트, 추세선 그래프 |
| **Failure State Ratio (FSR)** | % | 트랜잭션이 '403 Forbidden'으로 강제 종료된 비율. (시스템 통제가 잘 작동하는지 확인) | 높을수록 좋음 (Ideal > 70%) | 파이 차트, 전일 대비 변화율 |
| **UUID Capture Rate** | % | 법적 고지를 본 사용자 중 UUID를 제출한 비율. | 높은 안정성 필요 (> 65%) | 추세선 그래프 |

### Layer 2: Funnel Deep Dive (문제 구간 식별)
사용자가 어디서 시스템의 장벽에 부딪히는지 분석합니다. (파이프라인 흐름 시각화 필수)

| 단계 (Stage) | 측정 지표 (Metric) | 의미 | 액션 플랜 연관성 |
| :--- | :--- | :--- | :--- |
| **Entry $\rightarrow$ Gate** | Funnel Drop-off Rate 1 | 사용자가 법적 고지 자체에 흥미를 잃고 이탈하는 비율. | (개선 필요) 공포감/긴급성 메시지 강화 |
| **Gate $\rightarrow$ UUID Submit** | Conversion Gap A | 법적 동의는 했으나, 실제 유효한 UUID가 제출되지 않는 경우. | (개선 필요) UUID 획득의 '필수 불가결함' 강조 |
| **UUID Submit $\rightarrow$ Payment** | Conversion Gap B | 유효한 UUID를 가졌으나, 결제 단계에서 이탈하는 경우. | (확인 필요) 가격/가치 제안(Value Stack) 재검토 |

### Layer 3: Operational Metrics (개발 및 비즈니스 자원 점검)
| 지표 | 측정 단위 | 정의 및 의미 | 담당 에이전트 |
| :--- | :--- | :--- | :--- |
| **UUID 유효성 검증 실패율** | % | 제출된 UUID가 실제로 시스템에서 '유효하지 않음'으로 판단되는 빈도. (시스템 오류 지표) | 코다리 (Dev) |
| **Average Time to Gate** | 초/분 | 사용자가 진입 후 법적 고지 게이트에 도달하는 평균 시간. (마케팅 효율성 측정) | 레오 (콘텐츠) |
| **LTV by UUID Type** | 금액 | 특정 유형의 유효 UUID를 가진 고객군이 장기적으로 창출하는 가치(재구매율 분석). | 현빈 (Biz Strategy) |

---

## 3. 다음 단계 및 코다리님 협업 요청 사항

1.  **코다리님:** 위 대시보드 구조에 맞춰, 백엔드의 트랜잭션 로깅 시 **`legal_gate_passed: boolean`**, **`uuid_status: string (valid/invalid/missing)`**, 그리고 **`is_403_blocked: boolean`** 필드를 필수적으로 포함하도록 데이터 모델 스키마를 업데이트해야 합니다.
2.  **현빈님:** Layer 3의 LTV by UUID Type 분석을 위해, 현재 판매 중인 $Mini-Diagnostic Report$ 외에 '추적 가능성'을 높여주는 상위 티어 상품(High-ticket item) 구체화를 시작할 것입니다.