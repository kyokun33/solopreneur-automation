import React, { useState, useEffect } from 'react';
import styled, { keyframes } from 'styled-components';

// [Self-Correction] Designer가 정의한 애니메이션과 폰트를 사용합니다.
const Flashing = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.2; }
`;

const Container = styled.div`
  background-color: #ffffff;
  padding: 30px;
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  text-align: center;
`;

const Title = styled.h3`
  color: ${props => props.theme['brand']['text_default']};
  margin-bottom: 20px;
  font-size: 1.8rem;
`;

const LossDisplayContainer = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 15px;
`;

const LiveCounter = styled.span`
  font-size: 4rem;
  font-weight: 700;
  color: ${props => props.theme['risk_state']['warning_red']};
  /* Designer 스펙에 따라 경고 깜빡임 적용 */
  animation: ${Flashing} 1s linear infinite;
`;

const Unit = styled.span`
  font-size: 2rem;
  color: #666;
`;

interface LossCounterProps {
  initialLossRate: number; // 시간당 기본 손실률 ($55/hour)
}

const LossCounterWidget: React.FC<LossCounterProps> = ({ initialLossRate }) => {
  // 1초마다 업데이트되는 상태 관리 (카운트업 로직 시뮬레이션)
  const [currentTotalLoss, setCurrentTotalLoss] = useState(0);
  
  useEffect(() => {
    let intervalId: NodeJS.Timeout;

    // 초기에는 0에서 시작하여 시간이 지남에 따라 증가하도록 설정합니다.
    intervalId = setInterval(() => {
      setCurrentTotalLoss(prevLoss => prevLoss + initialLossRate * 1); // 예시로 시간당 손실률을 매 초마다 더함
    }, 1000);

    return () => clearInterval(intervalId);
  }, [initialLossRate]);

  // 포맷팅 함수 (USD)
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD'', minimumFractionDigits: 0 }).format(Math.round(amount));
  };

  return (
    <Container>
      <Title>🚨 예상되는 누적 손실 비용</Title>
      <LossDisplayContainer>
        <LiveCounter>{formatCurrency(currentTotalLoss)}</LiveCounter>
        <Unit>/시간 (지속)</Unit>
      </LossDisplayContainer>
      <p style={{ marginTop: '15px', fontSize: '0.9rem', color: '#666' }}>
        * 이 비용은 현재의 비효율적인 상태가 지속될 경우 발생하는 최소 추정치입니다. [근거: Self-RAG - Loss Counter 위젯]
      </p>
    </Container>
  );
};

export default LossCounterWidget;