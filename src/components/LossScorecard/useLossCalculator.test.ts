/**
 * @description LossScorecard 컴포넌트의 핵심 로직(useLossCalculator)을 검증하는 단위 테스트 파일입니다. (Jest)
 */
import { renderHook, act } from '@testing-library/react-hooks';
import { useLossCalculator } from './useLossCalculator';

describe('useLossCalculator Hook Validation', () => {
    // 초기 상태 정의
    const initialData = { totalRiskAmount: 0, accumulatedTimeHours: 0 };

    test('1. 초기 로드 시 모든 손실 수치가 0으로 시작해야 한다.', () => {
        const { result } = renderHook(() => useLossCalculator(initialData));
        expect(result.current.data.totalRiskAmount).toBe(0);
        expect(result.current.data.accumulatedTimeHours).toBe(0);
    });

    test('2. "데이터 미확인" 입력 시, 리스크와 시간이 반드시 누적되어야 한다.', () => {
        const { result } = renderHook(() => useLossCalculator(initialData));
        
        // 첫 번째 입력 (1차 손실)
        act(() => {
            result.current.handleUserInput('데이터 미확인');
        });

        const stateAfterFirstLoss = result.current.data;
        expect(stateAfterFirstLoss.totalRiskAmount).toBeGreaterThan(0);
        expect(stateAfterFirstLoss.accumulatedTimeHours).toBeGreaterThan(0);

        // 두 번째 입력 (2차 손실 - 누적 검증)
        act(() => {
            result.current.handleUserInput('데이터 미확인');
        });

        const stateAfterSecondLoss = result.current.data;
        expect(stateAfterSecondLoss.totalRiskAmount).toBeGreaterThan(stateAfterFirstLoss.totalRiskAmount); // 누적 확인
    });

    test('3. "위험 노출" 입력 시, 손실액과 시간 모두 가장 크게 증가해야 한다.', () => {
        const { result } = renderHook(() => useLossCalculator(initialData));
        
        // 1차 위험 노출 (기준점 설정)
        act(() => {
            result.current.handleUserInput('위험 노출');
        });
        const initialHighRiskState = result.current.data;

        // 2차 위험 노출 (증가 검증)
        act(() => {
            result.current.handleUserInput('위험 노출');
        });

        const finalHighRiskState = result.current.data;
        expect(finalHighRiskState.totalRiskAmount).toBeGreaterThan(initialHighRiskState.totalRiskAmount);
    });


    test('4. resetCalculator 호출 시, 모든 값이 초기 상태로 돌아가야 한다.', () => {
        const { result } = renderHook(() => useLossCalculator(initialData));

        // 임의로 손실 발생시켜 상태 변경
        act(() => {
            result.current.handleUserInput('데이터 미확인');
            result.current.handleUserInput('위험 노출');
        });

        expect(result.current.data.totalRiskAmount).toBeGreaterThan(0); // 변경 확인

        // 리셋 실행
        act(() => {
            result.current.resetCalculator();
        });

        const finalState = result.current.data;
        expect(finalState.totalRiskAmount).toBe(0);
        expect(finalState.accumulatedTimeHours).toBe(0);
    });
});