import React, { useState, useEffect } from 'react';
import styled from 'styled-components';

// --- Animation Definitions ---
const glitchAnimation = keyframes`
  0%, 18%, 22%, 25%, 53%, 57%, 100% { transform: translate(0); opacity: 1; }
  2% { transform: translate(-2px, 2px) scaleY(0.98); opacity: 0.8; }
  6% { transform: translate(-3px, -4px) scaleY(1.02); opacity: 0.7; }
  11% { transform: translate(5px, 2px) scaleY(0.99); opacity: 0.8; }
  16%, 20% { transform: translate(-3px, 4px) scaleY(1.01); opacity: 0.9; }
`;

const CounterWrapper = styled.div`
    padding: 20px 0;
    text-align: center;
    background-color: #1c1c2a; /* 배경 색상 */
    border-radius: 12px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
    animation: ${glitchAnimation} 0.5s infinite steps(1); /* 컴포넌트 자체에 글리치 적용 */

    h3 {
        color: #d4d4d8;
        font-size: 1.2rem;
        margin-bottom: 10px;
    }
`;

const CounterDisplay = styled.div`
  /* 숫자가 커지는 애니메이션을 위해 transition 속성을 활용합니다. */
  font-size: 3.5rem; /* 큰 글씨로 공포감 극대화 */
  font-weight: 700;
  color: #CC3333; /* 경고 레드를 최우선으로 사용 */
  transition: color 0.3s ease, transform 0.3s ease;
`;

interface LossCounterProps {
  initialLossRatePerHour: number; // $55/hour 고정값 [근거: Self-RAG]
}

/**
 * 실시간으로 손실액을 계산하고 표시하는 컴포넌트입니다.
 * setInterval을 사용하며, 이 로직은 별도의 상태 관리에서 분리되어야 합니다.
 */
const LossCounter: React.FC<LossCounterProps> = ({ initialLossRatePerHour }) => {
  // 1초마다 손실액이 증가하는 시뮬레이션을 위해 '누적 시간'을 카운트합니다.
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [totalLoss, setTotalLoss] = useState(initialLossRatePerHour * 55); // 초기값 설정 (예: 5시간분 손실)

  useEffect(() => {
    // setInterval을 사용하여 매초 상태를 업데이트합니다.
    const intervalId = setInterval(() => {
      setElapsedSeconds(prevTime => prevTime + 1);
      
      // LossRatePerHour * Time / 3600 (시간 단위로 변환)
      const newLossTotal = initialLossRatePerHour * (elapsedSeconds + 1) / 3600 * 55; 
      setTotalLoss(Math.round(newLossTotal));

    }, 1000); // 1초 간격

    // 컴포넌트 언마운트 시 인터벌을 반드시 클리어하여 메모리 누수를 방지합니다. [근거: 코딩 원칙]
    return () => clearInterval(intervalId);
  }, [initialLossRatePerHour]);


  return (
    <CounterWrapper>
      <h3>🚨 현재 계산된 예상 손실액 (Estimated Loss) 🚨</h3>
      {/* $lossTotal$ 변동이 이 Display에 반영됩니다. */}
      <CounterDisplay style={{ transform: 'scale(1)' }}>
        ${totalLoss.toLocaleString()}
      </CounterDisplay>
    </CounterWrapper>
  );
};

export default LossCounter;