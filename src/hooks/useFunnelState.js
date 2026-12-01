import { useState, useEffect } from 'react';

// 초기 Mock 데이터 및 상수 설정 [근거: Self-RAG]
const MOCK_INITIAL_LOSS = 50000; // 초기 손실액 (예시)
const LOSS_RATE_PER_HOUR = 55; // 시간당 손실률 ($/hour)

/**
 * Anti-Loss Funnel 상태 관리 커스텀 훅.
 * 사용자의 동의 여부와 실시간으로 변하는 예상 손실액을 관리합니다.
 * @returns {{ isAgreed: boolean, totalLoss: number, mockExitFunction: Function }}
 */
export const useFunnelState = () => {
    // state: { hasViewedDisclaimer: boolean, currentLossTotal: number }
    const [state, setState] = useState({ 
        hasViewedDisclaimer: false, 
        currentLossTotal: MOCK_INITIAL_LOSS 
    });

    /**
     * 사용자가 Disclaimer Gate에 동의했을 때 호출됩니다.
     * @param {boolean} agreed - 동의 여부 (true/false)
     */
    const handleAgreement = (agreed) => {
        if (agreed) {
            // 1. 상태 업데이트: 게이트 통과 기록
            setState(prev => ({ ...prev, hasViewedDisclaimer: true }));
            console.log("✅ Funnel State Updated: Disclaimer Gate Passed.");
            return true; // 성공적으로 진행했음을 반환
        } else {
            // 2. 상태 업데이트: 이탈 처리 (테스트 용도)
            setState(prev => ({ ...prev, hasViewedDisclaimer: false }));
            console.warn("❌ Funnel State Updated: Disclaimer Gate Failed/Aborted.");
            return false; // 진행 불가함을 반환
        }
    };

    /**
     * 시뮬레이션된 시간 경과에 따른 손실액 증가 로직 (Mock function)
     * 실제로는 사용자의 활동(페이지 체류 시간 등)을 측정하여 호출되어야 합니다.
     */
    const simulateLossIncrease = (minutesElapsed) => {
        // 1시간당 $55를 기준으로, 분 단위로 계산합니다.
        const timeFactor = minutesElapsed / 60; 
        const lossIncrement = LOSS_RATE_PER_HOUR * timeFactor;

        setState(prev => ({ 
            ...prev, 
            currentLossTotal: Math.floor(prev.currentLossTotal + lossIncrement) 
        }));
    };
    
    // 외부에서 Funnel 진입/이탈 추적을 할 수 있는 Mock 함수를 노출합니다.
    const mockExitFunction = (path, status) => {
        console.log(`📊 [Analytics Tracked] Path: ${path}, Status: ${status} (${new Date().toISOString()})`);
    };

    return { 
        state, 
        handleAgreement, 
        simulateLossIncrease, 
        mockExitFunction 
    };
};