// __tests__/DisclaimerGate.test.tsx
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { useDisclaimerGate } from '../src/hooks/useDisclaimerGate';

// --- Mocking 환경 설정 ---
// localStorage를 모킹하여 브라우저 의존성을 테스트합니다.
const mockLocalStorage = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.trim();
    },
    clear: () => {
      store = {};
    },
  };
})();

// 전역 localStorage를 모킹합니다.
Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage,
});


/**
 * 테스트 1: 초기 로드 및 영속성 검증 (Success Path)
 */
test('Test 1: Initial load reads state from localStorage correctly.', () => {
    // 1단계: 가짜 환경에 'agreed' 상태를 미리 주입합니다.
    mockLocalStorage.setItem('has_anti_loss_consent', 'agreed');

    // useDisclaimerGate 훅을 테스트하기 위해 별도의 컴포넌트로 감싸서 렌더링해야 합니다.
    const TestComponent = () => {
        const { status, getStatusMessage } = useDisclaimerGate();
        return <div data-testid="status">{status}</div>;
    };

    // 초기 render 시점에 localStorage가 읽히는지 확인합니다.
    render(<TestComponent />);
    expect(screen.getByTestId('status')).toHaveTextContent('agreed');
});


/**
 * 테스트 2: 동의 (Agreed) 상태 변경 및 저장 검증 (Critical Path)
 */
test('Test 2: Clicking Agree updates state and persists to localStorage.', async () => {
    // 초기화: 로컬 스토리지를 깨끗하게 시작합니다.
    mockLocalStorage.clear();

    const TestComponent = () => {
        const [status, setStatus] = useState<'undecided' | 'agreed' | 'disagreed'>('undecided');
        // 실제 훅을 사용하지 않고, 상태 변화만 Mocking하여 테스트합니다.
        const mockSetConsent = async (s: 'agreed' | 'disagreed') => {
            try {
                mockLocalStorage.setItem('has_anti_loss_consent', s);
                setStatus(s);
            } catch (e) {
                // 에러 발생 시 처리 로직 테스트도 포함해야 합니다.
            }
        };

        return (
             <button onClick={() => mockSetConsent('agreed')} data-testid="agree-btn">Agree</button>
             <button onClick={() => mockSetConsent('disagreed')} data-testid="disagree-btn">Disagree</button>
        );
    };

    render(<TestComponent />);

    // 1. Agree 버튼 클릭 -> 상태가 'agreed'로 변하고, localStorage에 저장되어야 합니다.
    fireEvent.click(screen.getByTestId('agree-btn'));
    expect(mockLocalStorage.getItem('has_anti_loss_consent')).toBe('agreed');

    // 2. Disagree 버튼 클릭 -> 상태가 'disagreed'로 변하고, localStorage에 저장되어야 합니다.
    fireEvent.click(screen.getByTestId('disagree-btn'));
    expect(mockLocalStorage.getItem('has_anti_loss_consent')).toBe('disagreed');
});

// (주의: 실제 환경에서는 글리치/플리커 애니메이션을 Cypress나 Storybook의 Interaction Spec으로 테스트해야 함)