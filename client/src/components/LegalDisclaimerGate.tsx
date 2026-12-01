import React from 'react';
import styled, { keyframes } from 'styled-components';

const FadeIn = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
`;

const DisclaimerOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(204, 51, 51, 0.6); /* Designer의 background_failure 사용 */
  backdrop-filter: blur(3px);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  animation: ${FadeIn} 0.5s ease-out;

  /* 이 컴포넌트가 활성화되면 다른 모든 요소를 차단하는 역할을 함 */
`;

const GateContent = styled.div`
  background: white;
  padding: 40px;
  border-radius: 12px;
  box-shadow: 0 15px 30px rgba(0, 0, 0, 0.2);
  max-width: 600px;
  text-align: center;
`;

const Headline = styled.h2`
  color: #CC3333; /* Warning Red 사용 */
  margin-bottom: 15px;
  font-size: 2rem;
`;

const BodyText = styled.p`
  color: #333;
  line-height: 1.6;
  margin-bottom: 30px;
`;

const ButtonWrapper = styled.div`
    display: flex;
    gap: 20px;
    justify-content: center;
`;

const LegalButton = styled.button`
    padding: 12px 30px;
    border: none;
    border-radius: 8px;
    font-size: 1rem;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
        opacity: 0.9;
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    }
`;

interface LegalDisclaimerGateProps {
  onProceed: () => void; // 사용자가 동의했을 때 호출될 콜백
}

const LegalDisclaimerGate: React.FC<LegalDisclaimerGateProps> = ({ onProceed }) => {
  return (
    <DisclaimerOverlay>
      <GateContent>
        <Headline>⚠️ 법적 고지 필수 확인 게이트</Headline>
        <BodyText>
          본 서비스의 모든 진단 결과 및 제안은 AI 모델 기반 추정치이며, **법률적/재무적 확정성을 가질 수 없습니다.** 사용자가 본 내용을 명확히 인지하고 동의해야만 다음 단계로 진행할 수 있습니다. [근거: 지난 의사결정 로그]
        </BodyText>
        <ButtonWrapper>
          <LegalButton onClick={onProceed} style={{ background: '#0066CC', color: 'white' }}>
            ✅ 모든 내용을 읽고 동의하며 다음 단계로 진행하기
          </LegalButton>
          <LegalButton onClick={() => alert('동의 거부. 서비스 이용이 불가능합니다.')} style={{ background: '#CCC', color: '#333' }}>
            나가기 (서비스 이용 불가)
          </LegalButton>
        </ButtonWrapper>
      </GateContent>
    </DisclaimerOverlay>
  );
};

export default LegalDisclaimerGate;