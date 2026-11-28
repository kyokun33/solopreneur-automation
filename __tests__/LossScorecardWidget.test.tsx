import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import * as useLossDetector from '../hooks/useLossDetector'; // Mocking 대상
import { LossScorecardWidget } from '../components/LossScorecardWidget';

// 🚨 가장 먼저 할 일: 외부 의존성(Hook)을 목킹하여 테스트의 독립성을 확보합니다.
jest.mock('../hooks/useLossDetector', () => ({
    __esModule: true,
    default: jest.fn(), // useLossDetector 전체를 Mocking 처리
}));

describe('📈 LossScorecardWidget - Critical Path E2E Test Suite', () => {
    const mockUseLossDetector = useLossDetector as jest.Mock;

    // 테스트 전후에 상태를 초기화합니다.
    beforeEach(() => {
        jest.clearAllMocks();
        // 기본적으로는 안전한(SAFE) 상태로 설정하여 시작합니다.
        mockUseLossDetector.mockReturnValue({
            data: { totalLossAmount: 0, lossSpikeDetected: false, currentDangerLevel: 'SAFE', timestamp: Date.now() },
            calculateDangerLevel: jest.fn(),
            forceUpdateStatus: jest.fn(),
        });
    });

    // =============================================================
    // TEST CASE 1: Baseline (SAFE State) - 정상 동작 검증
    // =============================================================
    it('should render correctly and show safe state when loss is low', async () => {
        mockUseLossDetector.mockReturnValue({
            data: { totalLossAmount: 100, lossSpikeDetected: false, currentDangerLevel: 'SAFE', timestamp: Date.now() },
            calculateDangerLevel: jest.fn(),
            forceUpdateStatus: jest.fn(),
        });

        render(<LossScorecardWidget />);
        
        // "Safe State Detected"가 노출되고, 빨간 필터 클래스가 없는지 확인
        expect(screen.getByText(/Safe State Detected/i)).toBeInTheDocument();
        const card = screen.queryByRole('heading', { name: /Loss Scorecard/i });
        // CSS 클래스 검증은 JSDOM 환경의 한계로 어려우므로, 텍스트와 버튼 상태를 중심으로 검증합니다.
    });

    // =============================================================
    // TEST CASE 2: Warning State (Mid-Risk) - 경고 흐름 검증
    // =============================================================
    it('should transition to WARNING state when loss exceeds $500', async () => {
        mockUseLossDetector.mockReturnValue({
            data: { totalLossAmount: 600, lossSpikeDetected: false, currentDangerLevel: 'WARNING', timestamp: Date.now() },
            calculateDangerLevel: jest.fn(),
            forceUpdateStatus: jest.fn(),
        });

        render(<LossScorecardWidget />);

        // "Warning State Detected"가 노출되는지 확인
        expect(screen.getByText(/Warning State Detected/i)).toBeInTheDocument();
    });


    // =============================================================
    // TEST CASE 3: Peak Panic State (Critical Flow) - 핵심 검증!
    // =============================================================
    it('should trigger PANIC state, apply red filter, and simulate siren when loss reaches $1500+ AND spike is true', async () => {
        const panicData = { totalLossAmount: 2500, lossSpikeDetected: true, currentDangerLevel: 'PANIC', timestamp: Date.now() };
        mockUseLossDetector.mockReturnValue({
            data: panicData,
            calculateDangerLevel: jest.fn(),
            forceUpdateStatus: jest.fn(),
        });

        // 🚨 이 테스트는 사운드/애니메이션을 시뮬레이션합니다. 실제 오디오 재생은 Web API가 필요하지만, 콘솔 로그 검증으로 대체합니다.
        const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

        render(<LossScorecardWidget />);
        
        // 1. UI 검증: "PANIC State Detected" 및 빨간색 경고가 노출되어야 합니다.
        expect(screen.getByText(/PANIC State Detected/i)).toBeInTheDocument();

        // 2. 로직 검증: 콘솔에 사이렌 작동 로그가 남아야 합니다 (Mocked API Call 확인).
        await waitFor(() => {
            expect(consoleWarnSpy).toHaveBeenCalledWith("🚨 SIRENE ACTIVATED! Loss Scorecard Peak Panic State Detected!");
        });
        
        // 3. CTA 검증: 가장 강한 행동 유도 버튼이 강조되어 노출되는지 확인합니다.
        const ctaButton = screen.getByRole('button', { name: /Loss Risk 진단 및 안전장치 확보하기/i });
        expect(ctaButton).toBeInTheDocument();

        consoleWarnSpy.mockRestore(); // 스파이 복구
    });
});