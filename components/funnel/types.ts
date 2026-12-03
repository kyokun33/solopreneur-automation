/**
 * Funnel UFD 핵심 데이터 구조 및 API 응답 계약서 (Contract)
 * 이 파일은 모든 프론트엔드 상태 관리의 Single Source of Truth가 되어야 합니다.
 */

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

/** Step 1: 리스크 점수 계산 결과 타입 */
export interface RiskCalculationResult {
    status: "success";
    risk_score: number; // 0 - 1000 사이의 값 (KPI)
    risk_level: RiskLevel;
    calculated_loss_estimate: {
        total_hours: number;
        estimated_cost: number; // Loss Aversion 자극 금액 ($)
    };
}

/** Step 2: 동의 확인 결과 타입 */
export interface ConsentCheckResult {
    status: "consent_granted" | "consent_required";
    can_proceed_to_funnel: boolean;
    message: string;
}

/** Step 3: 상태 전환 결정 결과 타입 */
export interface StateTransitionResult {
    status: "success";
    next_state: "INFO_CONSUMPTION" | "RISK_DISCOVERY" | "ACTION_REQUIRED" | "UNKNOWN";
    suggested_component: string | null; // 예: DisclaimerGateModule
    api_call_required: boolean;
}

/** Funnel 상태 정의 (State Machine) */
export type FunnelState = {
    stateName: string;
    description: string;
    isActive: boolean;
};

export const INITIAL_FUNNEL_STATE: FunnelState = {
    stateName: "INFO_CONSUMPTION",
    description: "사용자가 일반 정보를 습득하며 리스크를 인지하는 단계.",
    isActive: true,
};