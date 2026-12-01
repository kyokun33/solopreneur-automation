import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * @typedef {Object} FunnelState
 * @property {boolean} isProcessing - 현재 API 호출이 진행 중인지 여부.
 * @property {string | null} errorMessage - 마지막으로 수신된 에러 메시지 (e.g., "403 Forbidden").
 * @property {boolean} hasFailed - 핵심 로직 실패가 감지되었는지 여부.
 */

/**
 * Anti-Loss Funnel의 핵심 API 호출 흐름을 관리하는 커스텀 훅.
 * 실제 API 통신 실패(예: 403)를 시뮬레이션하고, 법적 고지 게이트로 강제 리다이렉션을 처리합니다.
 * @returns {FunnelState} 현재 Funnel의 상태 정보
 */
export const useAntiLossFunnelFailure = () => {
    const navigate = useNavigate();
    const [state, setState] = useState({
        isProcessing: false,
        errorMessage: null,
        hasFailed: false,
    });

    /**
     * 핵심 데이터 API 호출을 시뮬레이션합니다.
     * @param {function} apiCall - 실제 API를 호출하는 비동기 함수 (Promise<any>).
     */
    const attemptCriticalAPICall = useCallback(async (apiCall) => {
        setState(prev => ({ ...prev, isProcessing: true, errorMessage: null }));

        try {
            // 1. 실제 API 로직 호출 (이곳에 서버 통신 코드가 들어감)
            await apiCall();

            // 성공 시 상태 초기화 및 리셋 (필요하다면)
            setState(prev => ({ ...prev, isProcessing: false, hasFailed: false }));
            console.log("✅ Anti-Loss Funnel: 핵심 데이터 호출 성공.");

        } catch (error) {
            const errorName = error?.message || 'Unknown Error';
            let statusCode = 500; // 기본값 설정

            // 2. 에러 코드 분석 및 법적 리다이렉션 트리거
            if (typeof error === 'object' && error !== null && 'status' in error) {
                statusCode = error.status;
                const message = String(error).includes('403') ? "데이터 무결성 위반: 접근 권한 없음" : `API 실패 (${statusCode})`;
                
                if (statusCode === 403) {
                    // 핵심 로직: 403 Forbidden 에러 발생 시, 법적 게이트로 강제 이동
                    console.warn(`🚨 Anti-Loss Funnel: [CRITICAL] ${message} 감지. 법적 고지 게이트로 리다이렉션 시작.`);
                    setState(prev => ({ ...prev, isProcessing: false, errorMessage: message, hasFailed: true }));

                    // 3. 강제 리다이렉트 실행 (최대 1초 지연 후)
                    setTimeout(() => {
                        navigate('/disclaimer-gate', { replace: true }); // URL을 교체하며 이동
                    }, 1000);
                } else {
                     // 그 외의 에러는 일반적인 실패 상태로 처리
                    setState(prev => ({ ...prev, isProcessing: false, errorMessage: message, hasFailed: true }));
                }

            } else {
                 // 구조적 오류 (JSON 파싱 불가 등)
                console.error("❌ Anti-Loss Funnel: 예상치 못한 시스템 에러 발생:", error);
                setState(prev => ({ ...prev, isProcessing: false, errorMessage: "시스템 처리 불가", hasFailed: true }));
            }
        } finally {
             // 리다이렉션이 이미 시작된 경우 상태 업데이트 방지 로직 추가 필요 (보안 강화)
        }
    }, [navigate]);

    return { attemptCriticalAPICall, state };
};