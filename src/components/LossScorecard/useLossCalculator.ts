/**
 * @description Loss Scorecard의 핵심 로직을 처리하는 커스텀 훅 (State Machine Logic)
 * @param initialData 초기 리스크 및 시간 데이터를 받습니다.
 * @returns 현재 계산된 손실 데이터와 상태 업데이트 함수를 제공합니다.
 */
import { useState, useCallback } from 'react';

interface LossData {
    totalRiskAmount: number; // 법적/재정적 리스크 금액 (Loss)
    accumulatedTimeHours: number; // 시간 손실분 (Hour)
}

interface CalculatorState {
    data: LossData;
    // 상태 변화를 유발하는 이벤트 정의
    handleUserInput: (userInputType: '데이터 미확인' | '위험 노출') => void;
    resetCalculator: () => void;
}

/**
 * @description 법적 리스크 점수를 계산하고 상태를 관리합니다.
 * 이 훅은 전역적인 Loss Scorecard의 핵심 비즈니스 로직을 담당해야 합니다.
 */
export const useLossCalculator = (initialData: LossData): CalculatorState => {
    const [state, setState] = useState<LossData>(initialData);

    // 초기 상태값 정의 (스펙 기반)
    const INITIAL_RISK_AMOUNT = 0; // MVP 기준 초기 손실액은 0부터 시작한다고 가정
    const INITIAL_TIME_HOURS = 0;

    /**
     * @description 사용자의 입력에 따라 리스크를 누적하는 로직. (핵심 상태 전이)
     * @param userInputType 사용자 상호작용 유형 ('데이터 미확인' 또는 '위험 노출')
     */
    const handleUserInput = useCallback((userInputType: '데이터 미확인' | '위험 노출'): void => {
        let newRiskAmount = state.totalRiskAmount;
        let newTimeHours = state.accumulatedTimeHours;

        // 상태 전이 로직 (State Transition Logic)
        if (userInputType === '데이터 미확인') {
            // "데이터 미확인" 시: 법적 리스크 점수 급증 및 시간 손실 발생
            const addedRisk = 100 + Math.random() * 50; // 예시 값
            const addedTime = 0.5; // 최소 30분 이상 시간 손실
            newRiskAmount += addedRisk;
            newTimeHours += addedTime;

        } else if (userInputType === '위험 노출') {
             // "위험 노출" 시: 더 큰 리스크 발생, 급격한 경고 필요
            const addedRisk = 300 + Math.random() * 150;
            const addedTime = 2; // 최소 2시간 손실 가정
            newRiskAmount += addedRisk;
            newTimeHours += addedTime;

        } else {
            return;
        }

        // 상태 업데이트 및 로그 기록 (개발자 확인용)
        setState({
            totalRiskAmount: Math.round(newRiskAmount), // 금액은 정수로 반올림
            accumulatedTimeHours: parseFloat(newTimeHours.toFixed(2)),
        });
    }, [state]);

    /**
     * @description 계산기를 초기 상태로 리셋합니다.
     */
    const resetCalculator = useCallback(() => {
        setState({ totalRiskAmount: INITIAL_RISK_AMOUNT, accumulatedTimeHours: INITIAL_TIME_HOURS });
    }, []);


    return {
        data: state,
        handleUserInput,
        resetCalculator,
    };
};