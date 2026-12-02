// src/components/RiskTestComponent.tsx
import React, { useState } from 'react';
import { useRiskStateTransition } from '../hooks/useRiskStateTransition';

const RiskTestComponent = () => {
    // 1. Hook 호출 및 상태 분해
    const [riskState, updateRiskScore] = useRiskStateTransition(0);
    
    // 테스트용 스코어 증가 핸들러 (클릭 시 점수 증가)
    const handleIncreaseScore = (points) => {
        updateRiskScore(points);
    };

    return (
        <div style={{ padding: '20px', border: '1px solid #ccc' }}>
            <h1>🛡️ 리스크 상태 테스트 컴포넌트</h1>
            <p>현재 점수: <strong>{riskState.score}</strong>점 | 레벨: <span style={{ color: riskState.level === 'HIGH' ? '#CC3333' : (riskState.level === 'MEDIUM' ? '#FF9900' : '#28A745') }}>
                {riskState.level} ⚠️
            </span></p>
            <p>글리치 활성화: {String(riskState.isGlitchActive)} | 배너 표시 여부: {String(riskState.hasWarningBannerShown)}</p>

            <div style={{ marginTop: '20px' }}>
                <button onClick={() => handleIncreaseScore(15)}>+ 15점 (Low -> Medium)</button>
                {' '}
                <button onClick={() => handleIncreaseScore(40)}>+ 40점 (Medium -> High, Critical)</button>
            </div>

            {/* 시각적 경고 컴포넌트 (실제 UI에서 사용될 부분) */}
            {(riskState.isGlitchActive || riskState.level === 'HIGH') && (
                <div style={{ 
                    marginTop: '30px', 
                    padding: '20px', 
                    backgroundColor: '#ffe6e6', 
                    border: '2px solid #CC3333', 
                    animation: 'blink 0.5s infinite alternate' // CSS 애니메이션이 적용될 곳
                }}>
                    <h2>🚨 WARNING!</h2>
                    <p>당신의 리스크 점수가 임계치를 초과했습니다. 법적 고지 게이트가 필요합니다.</p>
                </div>
            )}
        </div>
    );
};

export default RiskTestComponent;