// src/hooks/useLossCalculator.ts
import { useState, useEffect, useMemo } from 'react';

/**
 * @typedef {'INITIAL' | 'PROGRESSING' | 'CRITICAL'} LossState
 * 손실 Scorecard의 현재 상태를 정의합니다.
 */

/**
 * @typedef {object} CalculatorParams
 * 계산에 필요한 기본 파라미터들입니다.
 * @param {number} initialLoss - 초기 리스크 노출로 인한 시작 손실액 (달러 단위).
 * @param {number} lossRatePerHour - 시간당 평균 손실률 ($/hour).
 * @param {(time: number) => boolean} criticalCheckFunction - 특정 조건(예: 계약 만료일 임박, 핵심 법규 위반 등)에 도달했는지 확인하는 함수.
 */

/**
 * 사용자의 리스크 노출 상태 변화에 따른 손실 점수를 계산하는 커스텀 훅 (Custom Hook).
 * 이 훅은 비즈니스 로직을 UI 컴포넌트에서 분리하여, 테스트 용이성을 극대화합니다.
 * @param {CalculatorParams} params - 계산 파라미터 객체.
 * @returns {{ lossTotal: number; state: LossState; secondsElapsed: number }} 현재 손실액과 상태를 반환합니다.
 */
export const useLossCalculator = ({ initialLoss, lossRatePerHour, criticalCheckFunction }: CalculatorParams): { lossTotal: number; state: LossState; secondsElapsed: number } => {
    // [WHY] Time-based calculation requires an effect hook to simulate real time passage and recalculation.
    const [secondsElapsed, setSecondsElapsed] = useState(0);
    const [lossTotal, setLossTotal] = useState(initialLoss);
    const [state, setState] = useState<LossState>('INITIAL');

    // [WHY] useEffect는 타이머 로직을 관리하고, 컴포넌트 언마운트 시 클린업 함수를 실행하여 메모리 누수를 방지합니다.
    useEffect(() => {
        let intervalId: NodeJS.Timeout;

        // 1초마다 시간 경과 및 손실액 업데이트 로직 실행
        intervalId = setInterval(() => {
            setSecondsElapsed(prevTime => prevTime + 1);

            const newLossTotal = calculateNewLoss(initialLoss, lossRatePerHour, secondsElapsed + 1);
            setLossTotal(newLossTotal);

            // State Machine Transition Logic: 상태 변화 감지 및 반영
            if (criticalCheckFunction(secondsElapsed + 1)) {
                setState('CRITICAL'); // 임계치 도달 시 Critical State로 강제 전환
            } else if (newLossTotal > initialLoss * 2) {
                 // 예시: 초기 손실의 2배를 초과하면 Progressive 상태로 격상
                 setState('PROGRESSING');
            } else if (initialLoss > 0 && newLossTotal === initialLoss) {
                // 초기 로드 시점에만 INITIAL 상태 유지
                setState('INITIAL');
            }
        }, 1000); // 1초 간격

        // 클린업 함수: 컴포넌트가 언마운트되거나 의존성이 변경될 때 타이머를 정리합니다.
        return () => clearInterval(intervalId);
    }, [initialLoss, lossRatePerHour, criticalCheckFunction]);


    /**
     * 손실 계산의 핵심 비즈니스 로직 (순수 함수).
     * @param {number} initial - 초기 손실액.
     * @param {number} rate - 시간당 손실률.
     * @param {number} timeSeconds - 경과된 초(초 단위 시간을 이용해 계산 정확도를 높임).
     * @returns {number} 누적된 총 손실 금액.
     */
    const calculateNewLoss = (initial: number, rate: number, timeSeconds: number): number => {
        // 시간당 손실률을 초당 손실률로 변환 (rate / 3600)
        const lossPerSecond = rate / 3600;

        // 총 손실액 = 초기 리스크 노출 비용 + 경과 시간 * 초당 손실률
        let calculatedLoss = initial + (lossPerSecond * timeSeconds);
        return parseFloat(calculatedLoss.toFixed(2)); // 소수점 둘째 자리까지 고정
    };

    // [WHY] useMemo를 사용하여 lossTotal이나 state가 불필요하게 재계산되는 것을 방지하고, 성능을 최적화합니다.
    const calculatedResult = useMemo(() => ({
        lossTotal: lossTotal,
        state: state,
        secondsElapsed: secondsElapsed
    }), [lossTotal, state, secondsElapsed]);

    return calculatedResult;
};

/**
 * 테스트를 위한 더미 Critical Check Function 예시.
 * 실제 서비스에서는 복잡한 비즈니스 로직(예: 법적 마일스톤)을 검사해야 합니다.
 */
export const isTimeCritical = (timeSeconds: number): boolean => {
    // 30초가 지나거나, 특정 시간대(예: 밤 12시~새벽 6시)에 도달하면 Critical 상태로 설정합니다.
    return timeSeconds >= 30;
};

export default useLossCalculator;