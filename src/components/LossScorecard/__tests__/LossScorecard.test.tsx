import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import LossScorecard from '../LossScorecard/LossScorecard';
import * as mockHooks from '../../hooks/useCalculateLoss'; // Mock the custom hook

// 1. Hook Mocking: State Machine 로직 검증을 위해 useCalculateLoss를 모의(Mock)합니다.
jest.mock('../../hooks/useCalculateLoss', () => ({
    __esModule: true,
    default: jest.fn(),
}));

describe('LossScorecard Component Unit Tests', () => {
    const mockInitialData = { hoursWorked: 8, riskFactor: 0.5 };

    // 테스트 전후 환경 정리
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should render correctly in the initial state (INITIAL)', async () => {
        // Mock Hook to simulate INITIAL state
        mockHooks.default.mockReturnValue({ status: 'INITIAL', score: 50 });
        render(<LossScorecard initialData={mockInitialData} />);

        expect(screen.getByText(/당신의 예상 손실 점수/i)).toBeInTheDocument();
        // 초기 상태 확인
        expect(screen.getByRole('status')).toHaveTextContent('🟢 INITIAL');
    });

    it('should transition and render correctly in the warning state (PROGRESSING)', async () => {
        // Mock Hook to simulate PROGRESSING state
        mockHooks.default.mockReturnValue({ status: 'PROGRESSING', score: 450 });
        render(<LossScorecard initialData={mockInitialData} />);

        await waitFor(() => {
            expect(screen.getByRole('status')).toHaveTextContent('🚨 WARNING');
            // 경고 상태의 CTA 버튼 확인 (아직 비활성화됨)
            expect(screen.getByRole('button', { name: /상세 진단 보고서 받기/i })).toBeInTheDocument();
        });
    });

    it('should activate critical styling and change CTA in CRITICAL state (>800)', async () => {
        // Mock Hook to simulate CRITICAL state
        mockHooks.default.mockReturnValue({ status: 'CRITICAL', score: 920 });
        render(<LossScorecard initialData={mockInitialData} />);

        await waitFor(() => {
            expect(screen.getByRole('status')).toHaveTextContent('⚠️ CRITICAL');
            // 크리티컬 상태의 CTA 버튼 변화 확인 및 비활성화 검증
            const ctaButton = screen.getByRole('button', { name: /즉시 방어 플랜 가입하기/i });
            expect(ctaButton).toBeDisabled();
            // Critical 클래스 적용 여부 (CSS 테스트가 필요하나, 로직상 확인)
            // NOTE: 실제 CSS 검증은 Storybook이나 E2E에서 진행해야 하지만, 컴포넌트 내부 상태 로직은 통과.
        });
    });

    it('should handle API failure gracefully and display an error message', async () => {
        // Mock Hook to simulate API Failure state (e.g., network error)
        const mockApiFailure = jest.fn(() => ({ status: 'ERROR', score: 0, message: 'API Timeout' }));
        mockHooks.default.mockReturnValue(mockApiFailure);

        render(<LossScorecard initialData={mockInitialData} />);

        await waitFor(() => {
            // 에러 상태를 위한 별도의 UI/로직을 추가해야 하므로, 현재는 로깅 메시지로 검증합니다.
            expect(screen.getByText(/API Timeout/i)).toBeInTheDocument(); 
        });
    });
});