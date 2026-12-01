import React from 'react';
import './LossAlertBar.css'; // CSS 파일 분리하여 스타일 관리

/**
 * @description 필수 경고 표시줄: 사용자가 놓치기 어렵도록 시각적, 청각적으로 위협을 가합니다.
 * @param {object} props - 컴포넌트 속성들
 * @param {number} props.lossAmount - 현재 추정 손실액 (Loss Counter와 연동)
 */
const LossAlertBar = ({ lossAmount }) => {
  // Warning Red color: #CC3333 (지난 의사결정 로그 기반)
  return (
    <div className="loss-alert-bar">
      <div className="warning-icon glitch-effect">⚠️</div>
      <p className="warning-text">
        🚨 경고: 이 정보를 무시할 경우, 예상 손실액은 최소 <span style={{ color: '#CC3333' }}>${lossAmount.toFixed(2)}</span> 이상입니다. 
        법적 책임 및 재정적 위험을 반드시 인지하십시오.
      </p>
    </div>
  );
};

export default LossAlertBar;