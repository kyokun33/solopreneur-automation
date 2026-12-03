// src/services/mockApiService.ts

/**
 * @interface ApiResponseSchema - 모든 API 호출의 표준 응답 스키마를 정의 (법적 책임 고지 필드 필수)
 */
export interface ApiResponseSchema {
  success: boolean;
  data?: any; // 성공 시 실제 데이터 로드
  errorMessage?: string;
  legalRiskMessage?: string; // 법적 리스크 경고 메시지 (필수)
}

/**
 * @module mockApiService - 고고플랙스 Anti-Loss Funnel의 백엔드 API 호출을 모킹합니다.
 * 모든 함수는 E2E 테스트 환경 구축 및 에러 핸들링 검증에 초점을 맞춥니다.
 */
export const mockApiService = {

  /**
   * 사용자의 초기 리스크 점수를 계산하는 로직을 시뮬레이션합니다.
   * @param userId 사용자 ID (테스트용)
   * @returns 성공적인 리스크 점수 데이터 또는 실패 스키마
   */
  calculateInitialRiskScore: async (userId: string): Promise<ApiResponseSchema> => {
    console.log(`[API Mock] Calling calculateInitialRiskScore for ${userId}...`);

    // 🐛 테스트 케이스 1: 네트워크 오류 시뮬레이션
    if (Math.random() < 0.1) { // 10% 확률로 실패 유도
      throw new Error("NETWORK_FAILURE: API Gateway Timeout.");
    }

    // ✅ 성공 시나리오
    await new Promise(resolve => setTimeout(resolve, 500)); // 네트워크 지연 시뮬레이션
    return {
      success: true,
      data: { score: Math.floor(Math.random() * 100) + 20, unit: "점" },
      legalRiskMessage: "⚠️ 경고: 초기 리스크 점수는 추정치이며, 최종 법적 책임액은 아닙니다.",
    };
  },

  /**
   * 사용자가 '추가 데이터 입력'을 시도할 때의 유효성 검증 로직을 시뮬레이션합니다.
   * @param data 사용자 입력 데이터 (예: 활동 로그)
   * @returns 성공적인 결과 또는 실패 스키마
   */
  validateUserDataForRisk: async (data: { activityLog: string }): Promise<ApiResponseSchema> => {
    console.log(`[API Mock] Calling validateUserDataForRisk with log: "${data.activityLog}"`);

    // 🐛 테스트 케이스 2: 데이터 유효성 오류 시뮬레이션
    if (!data.activityLog || data.activityLog.length < 10) {
      return {
        success: false,
        errorMessage: "VALIDATION_ERROR: 활동 로그가 너무 짧거나 누락되었습니다.",
        legalRiskMessage: "🚨 법적 고지: 충분한 데이터 없이 리스크를 판단할 수 없습니다. 정확한 진단을 위해 필수 정보를 제공해주세요.",
      };
    }

    // ✅ 성공 시나리오 (롤백 테스트에 사용)
    await new Promise(resolve => setTimeout(resolve, 300));
    return {
      success: true,
      data: { status: "Data validated successfully." },
      legalRiskMessage: "✅ 데이터 유효성 검증 완료. 다음 단계로 진행하세요.",
    };
  },

  /**
   * 핵심 결제/진단 API 호출을 시뮬레이션하며, 롤백 로직이 필요한 지점입니다.
   * @param isPaymentAttempt 실제 결제 여부 플래그
   */
  submitFinalDiagnosisAndPayment: async (isPaymentAttempt: boolean): Promise<ApiResponseSchema> => {
    console.log(`[API Mock] Calling submitFinalDiagnosisAndPayment (Payment: ${isPaymentAttempt})...`);

    // 🐛 테스트 케이스 3: 결제 실패 시나리오 (가장 중요)
    if (isPaymentAttempt && Math.random() < 0.4) { // 40% 확률로 결제 실패 유도
      return {
        success: false,
        errorMessage: "PAYMENT_FAILURE: 카드 정보 오류 또는 PG사 연결 문제.",
        legalRiskMessage: "🛑 중요 경고: 거래가 취소되었습니다. 법적 리스크는 여전히 존재하며, 재진단이 필요합니다.",
      };
    }

    // ✅ 성공 시나리오 (롤백/완료)
    await new Promise(resolve => setTimeout(resolve, 800));
    return {
      success: true,
      data: { finalScore: Math.floor(Math.random() * 100), status: "Diagnosis Complete." },
      legalRiskMessage: `🎉 진단 완료! 최종 리스크 점수 ${Math.random().toFixed(1)}점을 확인했습니다.`,
    };
  }
};

export type ApiService = typeof mockApiService;