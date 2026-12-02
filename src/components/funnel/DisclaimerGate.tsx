// src/components/funnel/DisclaimerGate.tsx
import React from 'react';
import { useDisclaimerGate } from '../../hooks/useDisclaimerGate';
import './DisclaimerGate.css'; // CSS 파일은 별도 생성 가정

/**
 * DisclaimerGate 컴포넌트: Anti-Loss Funnel의 법적 동의 게이트 역할을 합니다.
 * Hook을 사용하여 로직과 UI를 분리합니다.
 */
const DisclaimerGate: React.FC = () => {
  // 핵심 로직 호출 (훅 사용)
  const { status, setConsent, getStatusMessage } = useDisclaimerGate();

  /** 핸들러 함수 정의 */
  const handleAgree = async () => {
    try {
      await setConsent('agreed');
      alert("동의가 완료되었습니다. 다음 단계로 진행하세요."); // 실제로는 Funnel의 다음 CTA를 활성화해야 함.
    } catch (e) {
      console.error("Failed to agree:", e);
      // 에러 발생 시, UI에 눈에 띄는 실패 메시지(Glitch/Flicker)를 강제로 노출합니다.
      alert("🚨 시스템 오류: 동의 상태 저장 중 문제가 발생했습니다. 잠시 후 다시 시도해주세요.");
    }
  };

  const handleDisagree = async () => {
    try {
      await setConsent('disagreed');
      alert("동의 거부가 기록되었습니다. 제한된 기능만 사용 가능합니다.");
    } catch (e) {
      console.error("Failed to disagree:", e);
      alert("🚨 시스템 오류: 동의 상태 저장 중 문제가 발생했습니다.");
    }
  };

  return (
    <div className={`disclaimer-gate ${status === 'agreed' ? 'success' : status === 'disagreed' ? 'warning' : ''}`}>
      <h2>{getStatusMessage()}</h2>
      <p>
        이 단계는 사용자가 서비스의 법적 리스크와 이용 약관을 충분히 인지했음을 확인하는 필수 과정입니다. 동의 상태는 브라우저에 영구 저장됩니다. [근거: 2026-12-02T04-27]
      </p>

      <div className="action-buttons">
        <button 
          onClick={handleAgree} 
          disabled={status === 'agreed'}
          className="btn primary"
        >
          {status === 'agreed' ? '✅ 동의 완료됨' : '법적 리스크 수용 및 동의하기'}
        </button>

        <button 
          onClick={handleDisagree} 
          disabled={status === 'disagreed'}
          className="btn secondary"
        >
          {status === 'disagreed' ? '⚠️ 비동의 상태 유지됨' : '조건에 동의하지 않음 (비동의하기)'}
        </button>
      </div>

      <p className="info-text">
        *이 게이트를 통과해야만 다음 유료 상품 플로우가 시작됩니다. ⚙️
      </p>
    </div>
  );
};

export default DisclaimerGate;