/**
 * Loss Scorecard E2E Test Types
 * 모든 데이터 플로우와 상태 관리를 위한 타입 정의 파일입니다.
 */

export type DiagnosticResult = {
    lossScore: number; // 계산된 총 손실 점수 (0 ~ 1,500+)
    riskFactors: Record<string, number>; // 각 위험 요소별 기여도
    isCritical: boolean; // 임계점 초과 여부
};

export type ConversionState = {
    diagnosis: DiagnosticResult | null;
    consentGiven: boolean; // Disclaimer 동의 여부 (이것이 게이트웨이 통과 조건)
    // 추가적으로, 나중에 API 호출로 받을 사용자 정보가 여기에 들어갈 수 있습니다.
}