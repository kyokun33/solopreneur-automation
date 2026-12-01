import React from 'react';
import styled, { keyframes } from 'styled-components';

// --- Animation Definitions ---
const glitchAnimation = keyframes`
  0%, 18%, 22%, 25%, 53%, 57%, 100% { transform: translate(0); opacity: 1; }
  2% { transform: translate(-2px, 2px) scaleY(0.98); opacity: 0.8; }
  6% { transform: translate(-3px, -4px) scaleY(1.02); opacity: 0.7; }
  11% { transform: translate(5px, 2px) scaleY(0.99); opacity: 0.8; }
  16%, 20% { transform: translate(-3px, 4px) scaleY(1.01); opacity: 0.9; }
`;

const ModalContainer = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.85); /* 배경 어둡게 */
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  /* 글리치 효과를 모달 컨테이너에 적용하여 전역적인 경고 분위기 조성 */
  animation: ${glitchAnimation} 0.5s infinite steps(1);
`;

const ModalContent = styled.div`
  background-color: #1e1e2f; /* 어두운 배경 */
  padding: 40px;
  border-radius: 12px;
  width: 90%;
  max-width: 600px;
  box-shadow: 0 0 30px rgba(204, 51, 51, 0.8); /* 경고 레드로 그림자 강조 */

  h2 {
    color: #CC3333; /* Warning Red 메인 컬러 사용 */
    text-align: center;
    font-size: 2rem;
    margin-bottom: 10px;
    animation: flicker 0.5s infinite alternate;
  }

  p {
    color: #d4d4d8; /* 부드러운 회색 글씨 */
    line-height: 1.6;
    margin-bottom: 20px;
    font-size: 1rem;
  }

  /* 강제 동의 버튼 스타일 */
  ${props => props.$isConfirmed && `
    button {
      background-color: #CC3333; /* 경고 레드로 강조 */
      color: white;
      padding: 15px 30px;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-size: 1.1rem;
      transition: background-color 0.3s, transform 0.2s;
    }
    button:hover {
        background-color: #b32a2a;
        transform: scale(1.05);
    }
  `}
`;

// 플리커 효과 (애니메이션 정의)
const flicker = keyframes`
  from { opacity: 0.8; }
  to { opacity: 1; }
`;


interface DisclaimerModalProps {
  isOpen: boolean;
  onConfirm: () => void;
}

/**
 * 법적 고지 게이트 역할을 하는 필수 모달 컴포넌트.
 * 사용자가 '진짜 이해했음'을 기술적으로 확인(클릭)해야 다음 단계로 넘어갈 수 있도록 설계되었습니다.
 */
const DisclaimerModal: React.FC<DisclaimerModalProps> = ({ isOpen, onConfirm }) => {
  if (!isOpen) return null;

  return (
    <ModalContainer aria-modal="true" role="dialog">
      <ModalContent $isConfirmed={true}>
        <h2>🚨 경고: 법적 책임 및 손실 인지 고지 🚨</h2>
        <p>
          본 서비스(Anti-Loss Funnel)를 이용하는 것은 귀하가 **현 상태에 대한 잠재적인 재정적/법적 위험**을 명확히 인지했음을 의미합니다. <strong style={{ color: '#CC3333' }}>모든 정보는 추정치이며, 최종 법률 자문은 전문가에게 받으셔야 합니다.**
        </p>
        <p>
          이 Funnel을 통해 계산된 손실 예상액($lossTotal$)과 제시되는 솔루션의 효용성에 대한 모든 책임은 사용자 본인에게 있습니다. 다음 단계로 진행하시면, 위 모든 조건에 **명시적으로 동의**하는 것으로 간주됩니다.
        </p>
        <button onClick={onConfirm}>
          ⚠️ 네, 법적 위험을 인지하고 다음 단계로 진행하겠습니다. (동의)
        </button>
      </ModalContent>
    </ModalContainer>
  );
};

export default DisclaimerModal;