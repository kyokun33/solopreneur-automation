import React, { useState, useCallback } from 'react';
// 리스크 계산 로직과 게이지 컴포넌트를 포함합니다.

interface RiskScoreProps {
  initialScore: number; // 초기 점수 (예: 0)
}

const INITIAL_RISK_SCORE = 0;

/**
 * @description 사용자의 입력에 따라 법적 리스크 점수를 계산하고 시각화하는 핵심 컴포넌트.
 * [근거: CEO 지시, sessions/2026-12-02T19-08/designer.md]
 */
const RiskGauge: React.FC<RiskScoreProps> = ({ initialScore }) => {
  const [currentScore, setCurrentScore] = useState(initialScore);
  const [isDisclaimerAccepted, setIsDisclaimerAccepted] = useState(false);

  // ⚠️ 핵심 로직: 점수 변화를 감지하여 경고 애니메이션과 사운드를 트리거합니다.
  const handleRiskInput = useCallback((newInputData: any) => {
    // 1. 입력 데이터 기반으로 리스크 계산 (Placeholder for complex calculation logic)
    let newScoreChange = 0; // 실제로는 복잡한 로직이 들어갑니다.
    if (newInputData && newInputData.isHighRiskScenario) {
      newScoreChange = Math.min(Math.floor(Math.random() * 50) + 10, 60);
    } else {
      newScoreChange = -5; // 리스크 감소 시도 (실제로는 불가능해야 함)
    }

    setCurrentScore(prev => Math.max(0, prev + newScoreChange));
  }, []);


  // [TODO] 사운드 트리거 로직: 점수가 특정 임계치에 도달할 때 경고음을 재생하는 함수가 필요함.
  const triggerWarningSound = () => {
    console.warn("🚨 WARNING SOUND TRIGGERED! (Implementation required)");
    // new Audio('/path/to/warning_beep.mp3').play(); 
  };

  // [TODO] Glitch 효과 트리거: 점수가 특정 임계치를 넘을 때 글리치 클래스를 적용해야 합니다.
  const glitchClass = currentScore > 40 ? 'glitch-active' : '';

  return (
    <div className={`risk-gauge-container ${glitchClass}`}>
      <h2>당신의 예상 법적 리스크 점수:</h2>
      {/* 게이지 시각화 부분 */}
      <div className="gauge-display">
        <span role="status" aria-live="polite">{currentScore} / 100</span>
        <div className={`gauge-bar ${currentScore > 70 ? 'high-risk' : currentScore > 30 ? 'medium-risk' : 'low-risk'}`}></div>
      </div>

      {/* 사용자 입력 인터랙션 부분 */}
      <section className="user-interaction">
        <h3>현재 상황에 대한 판단 (가정):</h3>
        <p>당신의 행동(예: AI 도구 사용)이 가져올 법적 위험성을 선택하세요.</p>
        <button 
          onClick={() => { handleRiskInput({ isHighRiskScenario: true }); triggerWarningSound(); }}
          className="btn btn-danger"
        >
          위험한 행동을 했어요 (점수 상승)
        </button>
        {/* ... 다른 버튼들 추가 ... */}
      </section>

      {/* Disclaimer Gate 섹션 */}
      {!isDisclaimerAccepted && (
        <div className="disclaimer-gate">
          <h4>🚨 경고: 진행 전 법적 책임 고지</h4>
          <p>본 시뮬레이터는 정보 제공 목적이며, 발생하는 모든 리스크와 책임은 사용자에게 있습니다. <a href="/legal_waiver" onClick={(e) => { e.preventDefault(); setIsDisclaimerAccepted(true); }}>법적 면책 동의</a></p>
        </div>
      )}
    </div>
  );
};

export default RiskGauge;