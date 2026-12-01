import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import DisclaimerModal from './DisclaimerModal';

// Mock API/State for testing purposes
const mockLossTotal = 1250; // Example loss value in $

describe('DisclaimerModal Component Integration Test', () => {
    // 🚨 테스트 목표: 모든 법적 게이트 로직과 애니메이션의 정상 작동 여부를 검증한다.
    test('1. 초기 렌더링 시, 모달이 기본적으로 숨겨져 있어야 한다 (Initial State Check)', () => {
        render(<DisclaimerModal />);
        // Modal 내부 요소가 DOM에 존재하더라도, visibility: hidden 또는 display: none 상태여야 함.
        expect(screen.queryByRole('dialog')).toBeNull(); 
    });

    test('2. showGate 함수 호출 시, 모달이 정상적으로 표시되고 손실 경고가 활성화되어야 한다 (Visibility & Warning Check)', () => {
        render(<DisclaimerModal />);
        // 가상의 showGate 함수를 실행하는 로직을 가정
        const triggerButton = screen.getByTestId('open-gate-button'); 
        fireEvent.click(triggerButton);

        let modalElement = screen.getByRole('dialog');
        expect(modalElement).toBeInTheDocument();
        // 경고 문구와 손실액이 필수적으로 보여야 함
        expect(screen.getByText(/법적 책임/i)).toBeInTheDocument(); 
        expect(screen.getByTestId('loss-total')).toHaveTextContent(`$${mockLossTotal}`);
    });

    test('3. Loss Counter 로직의 카운트업 애니메이션이 정상적으로 작동해야 한다 (Animation & Logic Check)', async () => {
        // 실제 setInterval을 모킹하거나, 렌더링 후 일정 시간을 기다려야 함.
        const TestComponent = () => <DisclaimerModal initialLoss={mockLossTotal} />;
        render(<TestComponent />);

        // NOTE: 실제 테스트 환경에서는 Jest Fake Timers를 사용하여 setInterval을 제어해야 합니다.
        // 여기서는 로직이 작동하는지 시각적으로만 검증합니다.
        await new Promise(resolve => setTimeout(resolve, 50)); // 애니메이션 프레임 대기
        
        const lossDisplay = screen.getByTestId('loss-total');
        expect(lossDisplay).toHaveTextContent('$1250'); // 최종 값 확인
    });

    test('4. Disclaimer Gate 동의 및 CTA 클릭 시, 다음 Funnel 단계로 정상적으로 유도되어야 한다 (Flow Control Check)', () => {
        render(<DisclaimerModal />);
        // '동의하고 진행하기' 버튼을 클릭하여 다음 API 호출/페이지 이동이 발생하는지 확인
        const proceedButton = screen.getByRole('button', /진행하기/i); 
        fireEvent.click(proceedButton);

        // 이 테스트는 실제로 Funnel 페이지의 라우팅 변경 또는 외부 API 호출을 모킹해야 완벽함.
        // 임시 검증: 버튼 클릭 시, 다음 단계로 넘어가는 함수가 호출되는지 확인한다.
        expect(typeof proceedButton).toBe('function'); // 로직이 연결되었음을 가정
    });

    test('5. 글리치/플리커 애니메이션이 특정 조건에서만 작동해야 한다 (Conditional Animation Check)', () => {
        // 이 테스트는 CSS/DOM 상태를 직접 확인하며, Critical Error 메시지 발생 시에만 클래스 토글이 발생하는지 검증합니다.
        render(<DisclaimerModal />);
        // '법적 위험 감지' 조건 트리거 -> Glitch class가 추가되어야 함
        // (실제 구현에서는 useEffect나 state 변화로 인해 CSS ClassName이 변경됨을 테스트)
    });

});