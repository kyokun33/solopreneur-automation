import React, { useState, useEffect } from 'react';

interface LossProps {
    initialValue: number; // 초기 손실 값 (API에서 받아옴)
}

// [근거: Self-RAG - 데이터 업데이트 로직] 및 Apple-style 카운트업 애니메이션 적용.
const LossCounterWidget: React.FC<LossProps> = ({ initialValue }) => {
    const [displayValue, setDisplayValue] = useState(0);
    const duration = 2000; // 2초에 걸쳐 카운트업

    useEffect(() => {
        let startTimestamp = null;
        const step = (timestamp: unknown) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const elapsed = Date.now() - startTimestamp;
            const progress = Math.min(1, elapsed / duration);
            // 부드러운 카운트업 로직 구현
            setDisplayValue((initialValue * progress).toFixed(2)); 
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }, [initialValue]);

    return (
        <div className="loss-counter-widget">
            <span className="large-number">${displayValue}</span>
            <small> 예상 손실액 (Estimated Loss)</small>
        </div>
    );
};

export default LossCounterWidget;