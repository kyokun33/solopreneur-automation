import React, { useState, useCallback } from 'react';
import { LossCalculatorHook } from '../LossScorecard/useLossCalculator'; // 로컬 파일 경로 사용
import LossScorecard from '../LossScorecard/LossScorecard';
import './FunnelGateway.css';

/**
 * Funnel Gateway V2.0: Anti-Loss State Machine Core Component
 * 
 * 이 컴포넌트는 사용자 인터랙션에 따라 시스템의 '법적 리스크' 상태를 관리하는 핵심 게이트웨이 역할을 합니다.
 * LossCalculatorHook을 사용하여 모든 로직과 계산을 분리하고, UI는 순수한 결과물만 받습니다.
 */
const FunnelGateway: React.FC = () => {
    // 1. 초기 로직 및 State Hook 호출 (State Machine의 핵심)
    const [lossData, setLossData] = LossCalculatorHook(
        { initialRiskMinutes: 0, initialLegalExposure: 0 }, // Initial state definition
        { 
            onEventOccur: useCallback((type: string, value: number) => {
                // 여기에 Funnel 이벤트 발생 시 로직을 추가합니다.
                console.log(`[Funnel Event Detected] Type: ${type}, Value: ${value}`);
                // 예시: onEventOccur({ type: 'time_lapse', value: 5 });
            }, []
        }
    );

    const { currentLossMinutes, legalExposureAmount, isCrisisState } = lossData;

    // 2. Funnel 이벤트 발생 핸들러 (사용자 인터랙션 지점)
    const handleUserInteractionEvent = useCallback((event: string, value: number) => {
        console.log(`Handling event from UI: ${event} with value ${value}`);
        // 실제 사용자의 행동(예: 특정 버튼 클릭, 데이터 입력)에 따라 
        // lossData를 업데이트하는 함수 호출이 필요합니다.
    }, []);

    return (
        <section className="funnel-gateway">
            <h1>🚨 법적 리스크 경고: 당신의 손실을 즉시 계산합니다.</h1>
            
            {/* Funnel Event Trigger Point (예: "Disclaimer Gate" 통과 버튼) */}
            <div className="event-trigger-area">
                <button 
                    onClick={() => handleUserInteractionEvent('initial_gate', 1)}
                    style={{ backgroundColor: '#CC3333' }} // Loss Accent Color
                >
                    ⚠️ 법적 책임 인지 및 진단 시작 (시뮬레이션)
                </button>
            </div>

            <div className="loss-scorecard-container">
                <h2>📉 예상 손실 Scorecard</h2>
                {/* 3. 핵심 컴포넌트 통합 */}
                <LossScorecard 
                    currentMinutes={currentLossMinutes}
                    legalAmount={legalExposureAmount}
                    isCrisis={isCrisisState}
                />
            </div>

            {/* 추가적인 법적 경고 배너 등을 여기에 배치할 수 있습니다. */}
        </section>
    );
};

export default FunnelGateway;