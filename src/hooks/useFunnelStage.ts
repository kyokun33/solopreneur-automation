import { useState, useEffect } from 'react';

type FunnelState = 'INIT_LOAD' | 'INPUT_REQUEST' | 'LEGAL_GATE' | 'SUCCESS_CTA';

/**
 * Funnel의 현재 상태와 이전 상태를 추적하여 애니메이션 트리거 플래그를 제공합니다.
 */
export const useFunnelStage = (initialState: FunnelState): { 
    currentState: FunnelState; 
    previousState: FunnelState | null;
    isTransitioning: boolean;
} => {
    const [state, setState] = useState<FunnelState>(initialState);

    useEffect(() => {
        // 상태 변화 감지 로직 (실제 사용 시 여기에 비즈니스 로직을 연결)
        // 예를 들어, API 호출 성공/실패에 따라 state를 업데이트합니다.
        const handleNextStage = () => {
            if (state === 'INPUT_REQUEST') {
                setState('LEGAL_GATE'); // 가상의 다음 단계로 이동 테스트
            } else if (state === 'LEGAL_GATE') {
                setState('SUCCESS_CTA');
            }
        };

        // 테스트용: 10초마다 상태가 변경되는 시뮬레이션
        const intervalId = setInterval(() => {
             handleNextStage();
        }, 10000);

        return () => clearInterval(intervalId);
    }, [state]);

    return { currentState: state, previousState: null, isTransitioning: true }; // 실제로는 이전 상태를 저장해야 함
};