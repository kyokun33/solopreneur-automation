import React from 'react';
import { render, screen } from '@testing-library/react';
import DisclaimerGate from '../ui/DisclaimerGate';

describe('DisclaimerGate Component Testing', () => {
    const mockProps = (currentTime: number, duration: number) => ({ 
        currentTimeSeconds: currentTime, 
        videoDurationSeconds: duration 
    });

    test('1. [Breakpoint Test] 지정 시간대(75%-85%)가 아닐 때 컴포넌트가 렌더링되지 않아야 한다.', () => {
        // 테스트 케이스 1: 너무 이른 시점 (70%)
        render(<DisclaimerGate {...mockProps(35, 50)} />); // 70%
        expect(screen.queryByText(/법적 고지/i)).toBeNull();

        // 테스트 케이스 2: 너무 늦은 시점 (90%)
        render(<DisclaimerGate {...mockProps(45, 50)} />); // 90%
        expect(screen.queryByText(/법적 고지/i)).toBeNull();
    });

    test('2. [State Test] L1 Warning 구간(75%-80%)에서 경고가 올바르게 표시되어야 한다.', () => {
        // 75% ~ 79.99%
        render(<DisclaimerGate {...mockProps(37.5, 50)} />); // 75%
        const title = screen.getByText(/법적 고지/i);
        expect(title).toBeInTheDocument();
        // L1 Warning 메시지 포함 여부 확인 (구체적인 테스트를 위해 일부 문구를 Mocking)
        expect(screen.getByText(/사소한 오해가 막대한 금전적, 개인적 손실로 이어질 수 있습니다/i)).toBeInTheDocument();
    });

    test('3. [State Test] L2 Critical 구간(80%-85%)에서 최고 긴장도 경고가 표시되어야 한다.', () => {
        // 80% ~ 85%
        render(<DisclaimerGate {...mockProps(40, 50)} />); // 80%
        const title = screen.getByText(/법적 고지/i);
        expect(title).toBeInTheDocument();
        // L2 Critical 메시지 포함 여부 확인 (빨간색 강조가 가장 중요)
        expect(screen.getByText(/무한 책임에 노출될 수 있습니다/i)).toHaveStyle('color: rgb(204, 51, 51)'); 
    });

    // *실제 프로젝트에서는 모바일 반응형 테스트를 위해 Viewport Mocking을 사용해야 함.*
});