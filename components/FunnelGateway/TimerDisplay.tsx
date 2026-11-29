import React, { useState, useEffect } from 'react';

interface TimerProps {
    initialDays: number; // API에서 받아온 남은 기간 일수
}

// [근거: Self-RAG - 시간적 불안정성 부여] 및 Ticker Red Alert 변형 반영.
const TimerDisplay: React.FC<TimerProps> = ({ initialDays }) => {
    const [days, setDays] = useState(initialDays);

    useEffect(() => {
        // 타이머가 실시간으로 줄어드는 효과를 주기 위해 1분마다 감소한다고 가정합니다. (Mock)
        const intervalId = setInterval(() => {
            setDays(prevDay => Math.max(0, prevDay - 1));
        }, 60000); // 실제로는 더 복잡한 로직이 필요하지만, 일단 모킹으로 구현

        return () => clearInterval(intervalId);
    }, []);

    const getAlertClass = (currentDays: number) => {
        if (currentDays <= 7) return "alert-critical"; // Critical state
        if (currentDays <= 30) return "alert-warning"; // Warning state
        return "alert-default";
    };

    return (
        <div className={`timer-display ${getAlertClass(days)}`}>
            🚨 경고: 무료 진단 기회 남은 기간 <span className="countdown-number">{days}</span>일 ⚠️
        </div>
    );
};

export default TimerDisplay;