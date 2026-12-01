import { useState, useEffect } from 'react';

// 💾 [기술 계약서: LossData 인터페이스] - 어떤 데이터가 필요한지 정의합니다.
export interface LossCalculationResult {
    estimatedCostUSD: number; // 총 예상 손실액 (핵심 위기 요소)
    riskBreakdown: {
        timeSpentHours: number; // 시간 리스크 기여도
        legalExposureScore: number; // 법적 위험 점수 기여도
    };
    isLossCalculatedSuccessfully: boolean;
}

// 🎣 [Mock API Hook] - 실제 서버 통신 대신, 로직 흐름을 시뮬레이션합니다.
/**
 * @description 가상의 손실 계산 API를 호출하여 데이터를 가져오는 커스텀 훅입니다.
 * 이 훅은 컴포넌트가 마운트될 때 한 번 실행되어야 합니다.
 * @returns LossCalculationResult | null - 성공 시 데이터, 실패 시 null 반환
 */
export const useLossDataSimulation = (): Promise<LossCalculationResult> => {
    const [data, setData] = useState<LossCalculationResult | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // 🚨 실제 API 호출을 시뮬레이션하기 위해 지연 시간(Latency)을 설정합니다.
        const timer = setTimeout(async () => {
            try {
                // 🎯 목표: 초기 로딩 후, 데이터가 '계산되는' 느낌을 주어 사용자 몰입도를 높입니다.
                await new Promise(resolve => setTimeout(resolve, 1500)); // 1.5초 지연 시뮬레이션

                // ✨ 가짜 계산 로직 (Mock Calculation)
                const mockCost = Math.floor(Math.random() * (500 - 97 + 1)) + 97; // $97~$500 사이의 랜덤 값
                
                const result: LossCalculationResult = {
                    estimatedCostUSD: parseFloat(mockCost.toFixed(2)),
                    riskBreakdown: {
                        timeSpentHours: Math.floor(Math.random() * 10) + 1, // 1~10시간
                        legalExposureScore: Math.floor(Math.random() * 50) + 30 // 30~80점
                    },
                    isLossCalculatedSuccessfully: true,
                };

                setData(result);
            } catch (error) {
                console.error("Failed to simulate loss data fetching:", error);
                setData(null); // 실패 시 null 반환
            } finally {
                setIsLoading(false);
            }
        }, 500); // 초기 실행 지연

        return () => clearTimeout(timer);
    }, []);

    return { data, isLoading };
};