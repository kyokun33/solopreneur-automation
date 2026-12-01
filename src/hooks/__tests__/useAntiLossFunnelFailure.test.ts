import { renderHook, act } from '@testing-library/react-hooks';
import { BrowserRouter, MemoryRouter } from 'react-router-dom';
import { useAntiLossFunnelFailure } from '../useAntiLossFunnelFailure';

// @ts-ignore: 테스트 환경을 위한 임시 Mocking
const mockNavigate = jest.fn(); 
jest.mock('react-router-dom', () => ({
    ...jest.requireActual('react-router-dom'),
    BrowserRouter: ({ children }) => <MemoryRouter>{children}</MemoryRouter>,
    useNavigate: () => mockNavigate,
}));

describe('AntiLossFunnel Failure Logic (403 Test)', () => {
    beforeEach(() => {
        mockNavigate.mockClear();
    });

    test('1. 403 Forbidden 에러 발생 시 정확히 리다이렉트되어야 한다', async () => {
        // 실패를 시뮬레이션하는 Mock API 함수 (403 스키마 포함)
        const mockApiFailure = jest.fn(() => Promise.reject({ status: 403, message: 'Invalid token.' }));

        let resultHook;
        await act(async () => {
            // Hook 실행 및 실패 시나리오 트리거
            resultHook = renderHook(() => useAntiLossFunnelFailure());
            const { attemptCriticalAPICall } = resultHook.result.current;
            await attemptCriticalAPICall(mockApiFailure);
        });

        // 검증 1: 상태가 '실패'로 정확히 전환되었는지 확인
        expect(resultHook.result.current.state.hasFailed).toBe(true);
        expect(resultHook.result.current.state.errorMessage).toContain("403");

        // 검증 2: useNavigate가 호출되어 '/disclaimer-gate'로 리다이렉트 되었는지 확인 (핵심)
        await new Promise(resolve => setTimeout(() => {
            expect(mockNavigate).toHaveBeenCalledWith('/disclaimer-gate', { replace: true });
            resolve();
        }, 1200)); // timeout을 고려하여 충분한 시간 대기

    });

    test('2. 다른 유형의 에러 발생 시 (예: 500 Internal Server Error) 리다이렉트되지 않고 일반 실패 상태를 유지해야 한다', async () => {
        // 성공하지도, 403도 아닌 임의의 서버 에러 시뮬레이션
        const mockApiFailure = jest.fn(() => Promise.reject({ status: 500, message: 'Server Overload.' }));

        let resultHook;
        await act(async () => {
            resultHook = renderHook(() => useAntiLossFunnelFailure());
            const { attemptCriticalAPICall } = resultHook.result.current;
            await attemptCriticalAPICall(mockApiFailure);
        });

        // 검증 1: 상태가 '실패'로 전환되지만, 메시지는 500 에러여야 함
        expect(resultHook.result.current.state.hasFailed).toBe(true);
        expect(resultHook.result.current.state.errorMessage).toContain("API 실패 (500)");

        // 검증 2: 리다이렉션은 발생하지 않아야 함
        await new Promise(resolve => setTimeout(() => {
            expect(mockNavigate).not.toHaveBeenCalled();
            resolve();
        }, 1200));
    });
});