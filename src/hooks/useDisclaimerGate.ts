// src/hooks/useDisclaimerGate.ts
import { useState, useEffect, useCallback } from 'react';

/**
 * @typedef {'undecided' | 'agreed' | 'disagreed'} ConsentStatus
 */

const LOCAL_STORAGE_KEY = 'has_anti_loss_consent';

/**
 * Anti-Loss Funnel의 핵심 로직을 관리하는 커스텀 훅.
 * 법적 동의 상태를 localStorage에 저장하고, 이를 기반으로 전역 상태를 관리합니다.
 * @returns {{ status: ConsentStatus; setConsent: (status: 'agreed' | 'disagreed') => Promise<void>; getStatusMessage: () => string }}
 */
export const useDisclaimerGate = () => {
  // 1. 초기 로드 시 localStorage에서 상태를 읽어옵니다.
  const [status, setStatus] = useState<ConsentStatus>('undecided');

  useEffect(() => {
    try {
      const storedStatus = localStorage.getItem(LOCAL_STORAGE_KEY) as ConsentStatus | null;
      if (storedStatus && ['agreed', 'disagreed'].includes(storedStatus)) {
        setStatus(storedStatus);
      } else if (!localStorage.getItem(LOCAL_STORAGE_KEY)) {
        // 로컬 스토리지가 비어있으면 기본값은 undecided 유지
        setStatus('undecided');
      }
    } catch (error) {
      console.warn("🚨 [Codari Warning] localStorage 접근 실패: 법적 동의 상태를 메모리에서만 관리합니다.", error);
      // 에러 발생 시, 일단 'undecided'로 두고 UI에 경고 메시지를 띄울 수 있게 합니다.
    }
  }, []);

  /**
   * 사용자에게서 받은 동의 상태를 localStorage에 영속적으로 기록하고 전역 상태를 업데이트합니다.
   * @param {('agreed' | 'disagreed')} status - 사용자가 선택한 최종 상태
   * @returns {Promise<void>}
   */
  const setConsent = useCallback(async (status: 'agreed' | 'disagreed'): Promise<void> => {
    // 비동기 처리로 감싸서, 쓰기 작업의 성공 여부를 외부에서 알 수 있게 합니다.
    return new Promise((resolve, reject) => {
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, status);
        setStatus(status);
        console.log(`✅ [Codari Success] Anti-Loss Consent: ${status} 상태로 확정 및 저장 완료.`);
        resolve();
      } catch (error) {
        // 브라우저 보안 정책이나 에러 상황 대비
        console.error("❌ [Codari Critical Error] localStorage 쓰기 실패: 법적 동의 상태를 영속적으로 저장할 수 없습니다.", error);
        reject(new Error('Storage write failed'));
      }
    });
  }, []);

  /**
   * 현재 Funnel 단계에 맞는 사용자 피드백 메시지를 반환합니다.
   */
  const getStatusMessage = () => {
    switch (status) {
      case 'agreed':
        return "✅ 동의 완료: 모든 리스크 정보를 숙지하였으며, 서비스를 이용하는 데 법적 문제가 없음을 확인했습니다.";
      case 'disagreed':
        return "⚠️ 동의 거부: 현재 서비스 제공 조건에 동의하지 않아, 일부 기능 사용이 제한될 수 있습니다. (전문가 검토 필요)";
      case 'undecided':
      default:
        return "💡 필수 확인 단계: 서비스를 이용하기 전에 법적 리스크와 약관을 반드시 숙지해주세요.";
    }
  };

  return {
    status,
    setConsent,
    getStatusMessage,
  };
};