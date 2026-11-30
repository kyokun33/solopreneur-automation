/**
 * @jest-environment jsdom
 */
import { renderHook, act } from '@testing-library/react-hooks';
import { useLossCalculator, CalculationInput } from '../useLossCalculator';

// Mock React Hooks for testing the custom hook
describe('useLossCalculator Hook - State Machine Logic Validation', () => {
    let calculator;
    const mockInitialState = 0; // 계산 전 초기 상태는 0 가정

    beforeEach(() => {
        calculator = useLossCalculator();
    });

    it('1. 초기 상태에서 Loss Score가 0으로 시작하는지 검증해야 합니다.', () => {
        // Hook을 렌더링하여 초기 state 값을 확인합니다.
        const { result } = renderHook(() => calculator);
        expect(result.current.initialState()).toBe(mockInitialState);
    });

    it('2. 기본 조건 (Default State)에서 Loss Score가 정상 계산되는지 검증해야 합니다.', () => {
        // Test Case 1: 시간=2, 리스크/시간=55, 지연일수=1
        const input: CalculationInput = {
            initialHoursLost: 2,
            riskPerHour: 55, // $110 (Initial Loss)
            potentialDelayDays: 1, // $500 (Penalty)
        };
        // 예상 값: 110 + 500 = 610
        act(() => {
            calculator.calculateLossScore(input);
        });

        const { result } = renderHook(() => calculator);
        expect(result.current.breakdown?.calculatedFinalLoss).toBe(610);
    });


    it('3. 극한 조건 (High Loss State)에서 손실 계산이 누적되는지 검증해야 합니다.', () => {
        // Test Case 2: 시간=5, 리스크/시간=55, 지연일수=10 (최대 공포 유발 시나리오)
        const input: CalculationInput = {
            initialHoursLost: 5, // $275
            riskPerHour: 55, 
            potentialDelayDays: 10, // $5000
        };
        // 예상 값: 275 + 5000 = 5275
        act(() => {
            calculator.calculateLossScore(input);
        });

        const { result } = renderHook(() => calculator);
        expect(result.current.breakdown?.calculatedFinalLoss).toBe(5275);
    });
    
    it('4. 입력 데이터가 변경될 때마다 Loss Score가 즉시 업데이트되는지 검증해야 합니다.', () => {
        // 초기 계산 수행 (State A)
        act(() => {
            calculator.calculateLossScore({ initialHoursLost: 2, riskPerHour: 55, potentialDelayDays: 1 }); // $610
        });
        expect(calculator.breakdown?.calculatedFinalLoss).toBe(610);

        // 새로운 입력으로 상태 전환 (State B)
        act(() => {
            calculator.calculateLossScore({ initialHoursLost: 5, riskPerHour: 55, potentialDelayDays: 2 }); // $275 + $1000 = $1275
        });

        const { result } = renderHook(() => calculator);
        expect(result.current.breakdown?.calculatedFinalLoss).toBe(1275);
    });
});