// src/context/DisclaimerGateContext.tsx
"use client"; // Next.js App Router 사용 가정

import React, { createContext, useContext, useState, useEffect } from 'react';

/**
 * @typedef {object} AgreementDetails
 * @property {boolean} hasAgreed - 법적 동의 여부.
 * @property {string | null} source - 동의를 하게 된 경로 (예: /landing-page, /cta-link).
 * @property {Date | null} agreedAt - 동의한 시간 기록.
 */

/**
 * DisclaimerGateContext의 타입 정의
 */
export const DisclaimerGateContext = createContext(null);

/**
 * 사용자의 법적 동의 상태를 전역으로 관리하는 Provider 컴포넌트.
 * 이 Context는 Funnel 진입을 제어하는 핵심 로직입니다.
 */
export function DisclaimerGateProvider({ children }: { children: React.ReactNode }) {
  // 실제 환경에서는 쿠키 또는 LocalStorage에서 동의 상태를 로드해야 합니다.
  const [agreement, setAgreement] = useState<AgreementDetails>({
    hasAgreed: false,
    source: null,
    agreedAt: null,
  });

  /**
   * 사용자가 Disclaimer Gate에서 최종적으로 동의 버튼을 눌렀을 때 호출되는 함수.
   * @param {string} source - 동의가 발생한 페이지나 액션의 출처.
   */
  const handleAgreement = async (source: string): Promise<void> => {
    if (agreement.hasAgreed) {
      console.warn("이미 동의를 하셨습니다. 상태 변경 없음.");
      return;
    }

    // 1. API 호출 시뮬레이션: 서버에 동의 기록을 저장하는 비동기 로직이 들어갑니다.
    try {
        await new Promise(resolve => setTimeout(resolve, 500)); // 네트워크 지연 시뮬레이션
        console.log(`[API CALL SUCCESS] 법적 동의 상태를 성공적으로 서버에 저장했습니다. Source: ${source}`);

        // 2. 로컬/세션 상태 업데이트 (가장 중요!)
        setAgreement({
            hasAgreed: true,
            source: source,
            agreedAt: new Date(),
        });
    } catch (error) {
        console.error("법적 동의 기록 저장 실패:", error);
        throw new Error("동의 상태를 저장할 수 없습니다. 잠시 후 다시 시도해 주세요.");
    }
  };

  // 초기 로드 시 LocalStorage에서 동의 여부를 체크하는 useEffect (실제 구현 필요)
  useEffect(() => {
      // TODO: 실제 배포 시, 쿠키/LocalStorage에서 'user_disclaimer_agreed' 키를 읽어와 초기 상태를 설정해야 합니다.
      console.log("DisclaimerGateProvider가 로드되었습니다. 법적 동의 여부를 체크합니다.");
  }, []);

  return (
    <DisclaimerGateContext.Provider value={{ agreement, handleAgreement }}>
      {children}
    </DisclaimerGateContext.Provider>
  );
}

/**
 * Context를 사용하여 현재 동의 상태에 접근하는 커스텀 훅.
 */
export const useDisclaimerGate = () => {
  const context = useContext(DisclaimerGateContext);
  if (!context) {
    throw new Error('useDisclaimerGate는 DisclaimerGateProvider 내부에서만 사용 가능합니다.');
  }
  return context;
};

// export 타입 정의 (추가)
export type { AgreementDetails };