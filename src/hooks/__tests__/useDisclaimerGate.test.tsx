import { renderHook, act } from '@testing-library/react-hooks';
import { useDisclaimerGate } from '../useDisclaimerGate';

// 테스트 환경을 위해 localStorage 초기화가 필요합니다.
const setupLocalStorage = (key: string, value: any) => {
  localStorage.setItem(key, JSON.stringify(value));
};

describe('useDisclaimerGate Hook', () => {
  
  beforeEach(() => {
    // 테스트 시작 전 localStorage를 깨끗하게 초기화합니다.
    localStorage.clear(); 
  });

  test('1. 초기 로드 시: LocalStorage에 상태가 없을 경우 기본값(false)을 반환해야 한다.', () => {
    // 1-1. 환경 설정: 로컬 스토리지 비우기 (useEffect가 실행되도록 유도)
    setupLocalStorage('disclaimerGateStatus', null);

    // Hook 렌더링 및 상태 확인
    const { result } = renderHook(() => useDisclaimerGate());

    // 초기 렌더링 후, useEffect 내부에서 로딩이 완료되었다고 가정하고 검증합니다.
    expect(result.current.isConsented).toBe(false);
  });

  test('2. LocalStorage에 "CONSENTED" 상태가 저장되어 있을 경우, 즉시 true를 반환해야 한다.', () => {
    // 2-1. 환경 설정: 로컬 스토리지에 'CONSENTED' 값 강제 삽입
    setupLocalStorage('disclaimerGateStatus', 'CONSENTED');

    const { result } = renderHook(() => useDisclaimerGate());
    
    expect(result.current.isConsented).toBe(true);
  });

  test('3. setConsentStatus 호출 시: 동의 성공 케이스 (True) - 상태 업데이트 및 저장 확인', () => {
    const { result } = renderHook(() => useDisclaimerGate());
    
    // 초기 상태를 'UNCONSENTED'로 강제 설정하여 테스트 시작합니다.
    setupLocalStorage('disclaimerGateStatus', 'UNCONSENTED'); 
    
    // setConsentStatus 호출 (act() 사용 필수)
    act(() => {
      result.current.setConsentStatus(true);
    });

    // 결과 검증: Hook 내부 상태가 true로 변경되었는지 확인
    expect(result.current.isConsented).toBe(true);
    // 부가 검증: localStorage에 정확한 'CONSENTED' 값이 저장되었는지 확인
    expect(localStorage.getItem('disclaimerGateStatus')).toBe('"CONSENTED"');
  });

  test('4. setConsentStatus 호출 시: 동의 실패 케이스 (False) - 상태 초기화 및 클린업', () => {
    const { result } = renderHook(() => useDisclaimerGate());

    // 4-1. 환경 설정: 먼저 'CONSENTED' 상태로 세팅하여 테스트 시작합니다.
    setupLocalStorage('disclaimerGateStatus', 'CONSENTED'); 
    
    act(() => {
      result.current.setConsentStatus(false);
    });

    // 결과 검증: Hook 내부 상태가 false로 변경되었는지 확인
    expect(result.current.isConsented).toBe(false);
    // 부가 검증: localStorage의 'disclaimerGateStatus' 키 자체가 제거되었는지 확인 (Cleanup)
    expect(localStorage.getItem('disclaimerGateStatus')).toBeNull();
  });

});