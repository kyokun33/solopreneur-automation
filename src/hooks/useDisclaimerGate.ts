import { useState, useEffect } from 'react';

/**
 * @typedef {'UNCONSENTED' | 'CONSENTED'} DisclaimerState
 */

/**
 * 법적 동의 게이트 상태를 관리하는 커스텀 훅입니다.
 * 로컬 스토리지에 사용자 세션 기반으로 법적 동의 여부를 영속적으로 저장합니다.
 * @returns {{ isConsented: boolean, setConsentStatus: (boolean) => void }}
 */
export const useDisclaimerGate = (): { hasAgreed: boolean; isFirstVisit: boolean; checkConsent: (agreed: boolean) => void } => {
  const [isConsented, setIsConsented] = useState<boolean>(false);

  useEffect(() => {
    // 1. localStorage에서 동의 상태를 로드합니다. (영속성 확보)
    try {
      const storedConsent = localStorage.getItem('disclaimerGateStatus');
      if (storedConsent !== null) {
        const status: DisclaimerState = JSON.parse(storedConsent);
        setIsConsented(status === 'CONSENTED');
      }
    } catch (error) {
      console.warn("Disclaimer Gate Status 로드 실패:", error);
      // 에러 발생 시 안전하게 기본값(false)으로 유지합니다.
      setIsConsented(false); 
    }
  }, []);

  /**
   * 사용자에게 법적 동의를 받았을 때 호출하는 함수입니다.
   * 상태를 업데이트하고, localStorage에 영구적으로 저장하여 Funnel 전반에 걸쳐 일관성을 유지합니다.
   * @param {boolean} consentReceived - 실제 동의 여부 (API 검증 결과 등)
   */
  const setConsentStatus = (consentReceived: boolean): void => {
    if (consentReceived) {
      // 상태 업데이트 및 localStorage에 'CONSENTED'를 저장합니다.
      localStorage.setItem('disclaimerGateStatus', JSON.stringify('CONSENTED'));
      setIsConsented(true);
    } else {
      // 동의 실패 시, 강제로 UNCONSENTED로 설정하고 클라이언트 측에서 상태를 리셋할 수 있게 합니다.
      localStorage.removeItem('disclaimerGateStatus'); 
      setIsConsented(false);
    }
  };

  return {
    isConsented,
    setConsentStatus,
  };
};