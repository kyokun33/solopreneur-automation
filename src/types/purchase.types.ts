/**
 * @fileoverview 구매 시도에 필요한 데이터 구조 정의 (TypeScript Types)
 */
export interface PurchaseAttemptBody {
    legalConsentUuid: string; // 법적 동의 UUID (필수)
    userId: string; 
    email: string;
}

// 에러 응답 표준화 타입
export interface ApiErrorResponse {
    success: boolean;
    error: string;
    message: string;
    code: string;
}