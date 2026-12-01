import React, { useEffect, useState } from 'react';

// 카운트업 로직을 수행하는 핵심 컴포넌트
const LossCounter: React.FC<{ currentLoss: number }> = ({ currentLoss }) => {
    const [displayedValue, setDisplayedValue] = useState(0);

    useEffect(() => {
        let startTime: number | null = null;

        const animate = (time: DOMHighResTimeStamp) => {
            if (!startTime) startTime = time;
            const elapsed = time - (startTime as DOMHighResTimeStamp);
            
            // 0초에서 currentLoss까지 부드럽게 카운트업하는 로직
            const progress = Math.min(1, elapsed / 2000); // 2초 동안 카운트 완료 가정
            const newValue = Math.floor(progress * currentLoss);

            setDisplayedValue(newValue);

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                 // 최종 값으로 강제 고정하여 정확성을 높임
                setDisplayedValue(currentLoss);
            }
        };

        const animationFrameId = requestAnimationFrame(animate);

        return () => cancelAnimationFrame(animationFrameId);
    }, [currentLoss]); // currentLoss가 바뀔 때마다 애니메이션 재실행

    // 숫자를 쉼표로 구분하여 포맷팅합니다.
    const formatNumber = (num: number) => num.toLocaleString('ko-KR', { style: 'currency', currency: 'USD' });

    return (
        <div className="text-6xl font-extrabold text-[#CC3333] tracking-tight transition duration-500 animate-bounce">
            {formatNumber(displayedValue)} 
             <span className='text-2xl ml-4'>/시간</span>
        </div>
    );
};

export default LossCounter;