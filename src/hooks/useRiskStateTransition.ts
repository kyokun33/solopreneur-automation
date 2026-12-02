// src/hooks/useRiskStateTransition.ts
import { useState, useEffect, useCallback } from 'react';

/**
 * @typedef {'LOW' | 'MEDIUM' | 'HIGH'} RiskLevel
 */

/**
 * 리스크 상태 구조체 정의 (모든 값을 타입으로 관리하는 것이 중요합니다.)
 * @typedef {object} RiskState
 * @property {number} score - 현재 누적된 손실 점수.
 * @property {'LOW' | 'MEDIUM' | 'HIGH'} level - 현재 위험 레벨.
 * @property {boolean} isGlitchActive - 글리치 경고가 활성화되었는지 여부.
 * @property {boolean} hasWarningBannerShown - 최종 법적 경고 배너를 보여줬는지 여부.
 */

/**
 * 초기 리스크 상태 정의 (기본값 설정)
 * @type {RiskState}
 */
const initialRiskState = {
    score: 0,
    level: 'LOW',
    isGlitchActive: false,
    hasWarningBannerShown: false,
};

/**
 * 리스크 점수 변화에 따라 글리치 효과와 경고 배너를 순차적으로 트리거하는 Custom Hook.
 * 이 Hook은 단순한 상태 관리가 아닌, **UX의 의도적인 공포감 증폭**을 위한 핵심 로직입니다.
 * @param {number} initialScore - 컴포넌트 마운트 시 초기 리스크 점수.
 * @returns {[RiskState, React.Dispatch<React.SetStateAction<RiskState>>]} 현재 상태와 상태 업데이트 함수.
 */
export const useRiskStateTransition = (initialScore = 0) => {
    const [riskState, setRiskState] = useState(prev => ({ ...initialRiskState, score: initialScore }));

    /**
     * 리스크 점수를 업데이트하고, 이 변화가 Funnel의 시각적 경고 상태를 트리거합니다.
     * @param {number} points - 추가되는 리스크 포인트 (양수만 받습니다).
     */
    const updateRiskScore = useCallback((points) => {
        if (typeof points !== 'number' || points <= 0) return;

        setRiskState(prev => {
            // 1. 새로운 스코어 계산 및 레벨 결정
            const newScore = prev.score + points;
            let newLevel = 'LOW';

            // 임계치 (Threshold) 설정 - 이 값을 조정하여 Funnel의 강도를 바꿀 수 있습니다.
            if (newScore >= 100) {
                newLevel = 'HIGH';
            } else if (newScore >= 30) {
                newLevel = 'MEDIUM';
            }

            let nextState = { ...prev, score: newScore, level: newLevel };

            // 2. 경고 로직 실행 (Sequential Triggering Logic)
            
            // A. 레벨 변화 감지 및 글리치 트리거
            if (newLevel !== prev.level && newLevel === 'MEDIUM') {
                // LOW -> MEDIUM로 넘어갈 때: 초기 Warning/Glitch를 한번 시도합니다.
                nextState = { ...nextState, isGlitchActive: true }; 
            } else if (newLevel === 'HIGH' && !prev.isGlitchActive) {
                 // Medium -> High로 급격히 넘어갈 때: 가장 강한 경고를 발동시킵니다.
                nextState = { ...nextState, isGlitchActive: true }; 
            } else if (newLevel !== prev.level && newLevel === 'LOW') {
                // 레벨이 하락하거나 변화가 적을 경우: 모든 상태 초기화 시도.
                 nextState = { ...nextState, isGlitchActive: false }; 
            }


            // B. 최종 경고 배너 발동 (Highest Priority)
            if (newLevel === 'HIGH' && !prev.hasWarningBannerShown) {
                // High 레벨에 도달했고 아직 법적 고지(Disclaimer)를 보여주지 않았다면, 강제 플래그 설정.
                return { 
                    ...nextState, 
                    isGlitchActive: true, // 글리치도 함께 활성화
                    hasWarningBannerShown: false // 다음 번에 다시 한번 경고가 필요할 수 있으므로 False로 유지하거나, 별도의 로직이 필요합니다. (여기서는 High 도달 시 강제 플래그)
                };
            }

            // 기본 상태 반환
            return nextState;
        });
    }, []);


    // 이펙트: 리스크 레벨 변화에 따른 DOM 조작 및 애니메이션 시작/종료 처리를 할 수 있습니다. 
    // (예: 'High' 레벨로 변경되는 순간, 부모 컴포넌트에 CSS 클래스를 추가하여 강제 깜빡임 효과를 줄 수 있음)
    useEffect(() => {
        console.log(`[Risk Transition] Score changed to ${riskState.score}. Level is ${riskState.level}.`);

        if (riskState.level === 'HIGH' && !riskState.hasWarningBannerShown) {
            // High 레벨 도달 시, 2초 카운트다운 후 강제 경고를 발동시키는 로직을 추가할 수 있습니다.
            const timer = setTimeout(() => {
                console.warn("🚨 FATAL: Critical Risk Detected! Disclaimer Gate Must Be Shown!");
                // 실제로 Warning Banner 컴포넌트를 Mount 시키는 API 호출이나 Redux Action이 여기에 들어갑니다.
            }, 2000);

            return () => clearTimeout(timer);
        }
    }, [riskState.level, riskState.score, riskState.hasWarningBannerShown]);


    return [riskState, updateRiskScore];
};