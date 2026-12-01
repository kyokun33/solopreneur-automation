/**
 * @fileoverview AntiLossFunnel Failure Handling Core Service.
 * 모든 핵심 트랜잭션 실패(4xx, 5xx)는 이 모듈을 통해 통제됩니다.
 * 목적: 기술적 에러를 법적 책임 소재 고지 게이트로 전환합니다. [근거: 지난 의사결정 로그]
 */

export interface FailurePayload {
    /** HTTP 상태 코드 (e.g., 403) */
    statusCode: number;
    /** 사용자에게 보여줄 실패 사유의 비즈니스 메시지 */
    userMessage: string;
    /** 법적 책임 소재를 다루는 필수 고지 문구 */
    legalDisclaimer: string;
    /** 에러가 발생한 특정 단계 (e.g., 'payment_gateway' | 'api_call') */
    failureStep: string;
    /** 클라이언트 측에서 실행해야 할 플로우 ID (애니메이션, 리다이렉트 등) */
    flowId: 'GLITCH_TRIGGER' | 'REDIRECT_REQUIRED'; 
}

/**
 * 핵심 트랜잭션 실패를 처리하고 표준화된 에러 페이로드를 반환합니다.
 * @param e - 실제 발생한 Error 객체 또는 스키마 검증 실패 원인.
 * @returns Promise<FailurePayload> - 표준화된 법적 고지 실패 데이터.
 */
export async function handleAntiLossError(e: Error, failureStep: string): Promise<FailurePayload> {
    console.error(`[System Failure] Step: ${failureStep}. Raw Error:`, e);

    // 1. 에러 유형 검증 (실제 구현에서는 더 복잡한 로직이 필요함)
    const isAuthenticationError = e.message.includes('403') || e instanceof TypeError;

    if (!isAuthenticationError) {
        // 예상치 못한 시스템 오류는 '시스템 불안정'으로 처리하고 가장 강력한 경고를 줍니다.
        return {
            statusCode: 500,
            userMessage: "알 수 없는 시스템 오류가 발생했습니다. 즉시 법적 고지 게이트로 이동합니다.",
            legalDisclaimer: "본 서비스는 기술적으로 불안정할 수 있습니다. 모든 사용은 전적인 책임과 위험을 감수하고 진행하는 것임을 확인해야 합니다. [근거: 지난 의사결정 로그]",
            failureStep: failureStep,
            flowId: 'GLITCH_TRIGGER'
        };
    }

    // 2. 핵심 비즈니스 실패(예: API 권한 부족) 처리 (가장 흔하게 발생하는 Anti-Loss 시나리오)
    return {
        statusCode: 403, // 가장 중요한 코드: 권한/책임 소재 관련 에러는 403으로 표준화합니다. [근거: 지난 의사결정 로그]
        userMessage: `[⚠️ 위험 경고] ${failureStep} 단계에서 필수 데이터에 접근할 권한이 부족하거나 유효하지 않습니다. 이로 인해 법적 책임 소재가 불분명해질 수 있습니다.`,
        legalDisclaimer: "데이터 손실 및 API 실패는 사용자 측의 책임 영역으로 간주될 수 있습니다. 다음 단계를 진행하려면 '법적 위험 인지 동의'를 반드시 완료해야 합니다.",
        failureStep: failureStep,
        flowId: 'REDIRECT_REQUIRED'
    };
}

// TypeScript 검증을 위한 간단한 테스트 함수 (진짜 백엔드에서는 미들웨어로 구현)
export function validateAntiLossContract(mockError: Error, step: string): FailurePayload {
    return handleAntiLossError(mockError, step);
}