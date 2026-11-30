import React, { useState, useEffect } from 'react';
// Mock API Call for initial testing
const useCalculateLoss = () => {
    const [lossState, setLossState] = useState({ status: 'INITIAL', score: 0 });

    useEffect(() => {
        // Simulate fetching data from the backend /api/v1/calculate_loss endpoint
        setTimeout(() => {
            // Mock successful state transition to PROGRESSING after delay
            setLossState({ status: 'PROGRESSING', score: Math.floor(Math.random() * 500) });
        }, 1500);
    }, []);

    return lossState;
};

interface LossScoreCardProps {
    // Initial parameters passed from the parent component (e.g., user input duration/risk)
    initialData: { hoursWorked: number, riskFactor: number };
}

const LossScorecard: React.FC<LossScoreCardProps> = ({ initialData }) => {
    const lossState = useCalculateLoss(); // Use the mock hook for now

    // Derived state logic based on current score/status
    const isCritical = lossState.score > 800;
    const displayStatus = isCritical ? '⚠️ CRITICAL' : (lossState.status === 'PROGRESSING' ? '🚨 WARNING' : '🟢 INITIAL');

    return (
        <div className={`loss-scorecard ${isCritical ? 'critical-bg' : ''}`}>
            <h2 className="headline">당신의 예상 손실 점수</h2>
            <p className={`status-${displayStatus.toLowerCase()}`}>{displayStatus}</p>

            {/* 1. Core Gauge Component */}
            <div className="gauge-container">
                <div className={`gauge-fill ${isCritical ? 'critical' : ''}`} style={{ width: `${Math.min(lossState.score, 1000) / 10}%` }}></div>
                <span className="current-score">{lossState.score.toLocaleString()}</span>
                <span className="unit">점</span>
            </div>

            {/* 2. Breakdown Chart Placeholder */}
            <div className="breakdown-section">
                <h3>손실 breakdown (시간 vs 리스크)</h3>
                <div className="chart-placeholder" role="figure">
                    {/* Future implementation: <PieChart data={...} /> */}
                    [차트 구현 예정] 시각적 손실 분포 분석
                </div>
            </div>

            {/* 3. Call to Action (CTA) - State Dependent */}
            <button className={`cta-button ${isCritical ? 'danger' : ''}`} disabled>
                {lossState.status === 'CRITICAL' ? "즉시 방어 플랜 가입하기" : "상세 진단 보고서 받기"}
            </button>

            {/* Hidden debug/log element */}
            <div style={{ marginTop: '20px', fontSize: '0.8rem', color: '#666' }}>
                Current Status: {lossState.status} | Score: {lossState.score}
            </div>
        </div>
    );
};

export default LossScorecard;