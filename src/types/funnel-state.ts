// Funnel Gateway V2.0 상태 관리 및 타입 정의
export type UserAction = 'legal_consent' | 'data_submit' | 'abandon';

export interface FunnelState {
    step: number; // 1 (Initial) -> 2 (Legal Check) -> 3 (Data Input) -> N/A (Complete)
    lossAmount: number; // 현재까지 누적된 예상 손실 금액 ($)
    isLegalConsentGiven: boolean; // 법적 동의 여부
    hasSubmittedData: boolean; // 데이터 제출 완료 여부
}

export interface FunnelProps {
    initialState: FunnelState;
    lossRatePerHour: number; // 시간당 예상 손실율 (e.g., 55)
    onConversionComplete: (finalLossAmount: number, finalStatus: 'success' | 'error') => void; // 최종 결과 콜백
}