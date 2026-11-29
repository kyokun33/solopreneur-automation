/**
 * Disclaimer Gate API Service Layer
 * @description 실제 백엔드 호출을 시뮬레이션하는 서비스 계층입니다. 
 * 테스트 목적으로 실패와 성공 상태를 강제로 주입할 수 있도록 설계되었습니다.
 */

import { ApiResponse, FunnelData } from '../types'; // 가상의 타입 정의 파일 참조

// 전역 상태 (테스트 환경에서 모킹 변수로 사용)
let forceFailure: boolean = false;
let forceRefusal: boolean = false;

/**
 * API 호출 실패/성공 시나리오를 강제 설정합니다. 테스트 용도입니다.
 * @param shouldFail - true로 설정하면 항상 네트워크 에러 발생을 시뮬레이션합니다.
 * @param shouldRefuse - true로 설정하면 사용자가 명시적으로 거부한 상태를 시뮬레이션합니다.
 */
export const setApiSimulationState = (shouldFail: boolean, shouldRefuse: boolean) => {
    forceFailure = shouldFail;
    forceRefusal = shouldRefuse;
};

/**
 * Funnel 데이터 로딩 API 호출을 시뮬레이션합니다.
 * @returns 성공적으로 로드된 FunnelData 객체 또는 에러를 담은 Promise
 */
export const loadFunnelData = async (): Promise<ApiResponse<FunnelData>> => {
    console.log("🚀 [API] Disclaimer Gate 데이터 로딩 시작...");

    // 1. 강제 실패 시나리오 체크 (네트워크/서버 에러)
    if (forceFailure) {
        console.error("[API ERROR] Force Failure triggered: Network connection lost or API endpoint down.");
        return Promise.reject({ status: 503, message: "Service Unavailable. Please try again later." });
    }

    // 2. 사용자 거부 시나리오 체크 (클라이언트 측 비즈니스 로직 실패)
    if (forceRefusal) {
        console.warn("[API WARNING] Force Refusal triggered: User did not agree to terms.");
        return Promise.resolve({ success: false, data: null, message: "사용자 동의가 필요합니다." });
    }

    // 3. 성공 시나리오 (기본 플로우)
    try {
        // 실제 API 호출 로직이 들어갈 자리입니다. (e.g., axios.get('/api/v1/funnel-data'))
        await new Promise(resolve => setTimeout(resolve, 800)); // 네트워크 지연 시뮬레이션
        const mockData: FunnelData = {
            lossRatePerHour: 55, // Self-RAG 근거 값 사용
            totalPotentialLoss: 1234.56,
            breakdown: [{ timeRisk: 70, financialRisk: 30 }]
        };

        return { success: true, data: mockData, message: "데이터 로딩 성공." };

    } catch (error) {
        console.error("[API ERROR] Unknown failure during successful run simulation.", error);
        // Fallback 에러 처리
        return Promise.reject({ status: 500, message: "Internal Server Error. 시스템 점검이 필요합니다." });
    }
};

/**
 * 가상의 타입 정의 (실제 프로젝트에서는 별도 파일로 분리해야 합니다.)
 */
export type FunnelData = {
    lossRatePerHour: number; // $55/hour 고정값 [근거: Self-RAG]
    totalPotentialLoss: number;
    breakdown: Array<{ timeRisk: number, financialRisk: number }>;
};

export type ApiResponse<T> = {
    success: boolean;
    data?: T;
    message: string;
};