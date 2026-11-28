/**
 * Loss Scorecard State Detector Hook
 * @description Loss 발생 상황을 감지하고, 현재 '위기 상태(Danger Level)'를 반환하는 핵심 로직입니다.
 */
import { useState, useEffect } from 'react';

// --- 타입 정의 (TypeScript Strict) ---
export type DangerLevel = 'SAFE' | 'WARNING' | 'PANIC';

interface LossData {
  timestamp: number; // 데이터 수집 시점
  totalLossAmount: number; // 누적 손실 금액 ($)
  lossSpikeDetected: boolean; // 최근 급증 여부 (Loss Spike)
  currentDangerLevel: DangerLevel; // 최종 판정 레벨
}

interface LossDetectorProps {
    initialData?: Partial<LossData>;
    apiEndpoint: string; // 실제 API 엔드포인트
}

/**
 * Loss Scorecard의 현재 위기 상태와 데이터를 관리합니다.
 * 이 Hook은 외부 데이터 소스(API)를 구독하고, 임계점 로직을 실행하는 역할을 합니다.
 */
export const useLossDetector = (props: LossDetectorProps) => {
    const [data, setData] = useState<LossData>(() => props.initialData || {
        timestamp: Date.now(),
        totalLossAmount: 0,
        lossSpikeDetected: false,
        currentDangerLevel: 'SAFE',
    });

    // 임계점 정의 (지난 의사결정 로그 기반)
    const CRITICAL_THRESHOLD = 1500; // $1,500
    const HIGH_THRESHOLD = 500;     // $500

    // 외부 API 호출 시뮬레이션 로직 (실제로는 useEffect와 fetch를 사용해야 함)
    useEffect(() => {
        console.log(`[Detector] Initializing loss detection from ${props.apiEndpoint}`);
        // 실제 환경에서는 여기서 setInterval 또는 WebSocket을 통해 데이터를 수신하고,
        // 데이터가 들어올 때마다 calculateDangerLevel을 호출하여 state를 업데이트 해야 합니다.

        const updateLossStatus = async (newAmount: number, spike: boolean) => {
            console.log(`[Detector] Receiving new data point: $${newAmount}`);
            
            let calculatedLevel: DangerLevel;
            if (newAmount >= CRITICAL_THRESHOLD && spike) {
                calculatedLevel = 'PANIC'; // 최대 위험도 + 급증
            } else if (newAmount >= HIGH_THRESHOLD) {
                calculatedLevel = 'WARNING'; // 중위험도
            } else {
                calculatedLevel = 'SAFE';
            }

            setData({
                timestamp: Date.now(),
                totalLossAmount: newAmount,
                lossSpikeDetected: spike,
                currentDangerLevel: calculatedLevel,
            });
        };

        // Mock API 호출 시뮬레이션 (테스트 목적으로 임시 로직 삽입)
        const intervalId = setInterval(() => {
             // 예시: 시간이 지날수록 Loss가 증가한다고 가정합니다.
             let mockLoss = Math.floor(Math.random() * 2000); // 최대 $2,000까지 랜덤 상승
             let mockSpike = mockLoss > 1000 && Math.random() < 0.5;

             updateLossStatus(mockLoss, mockSpike);
        }, 3000);

        return () => {
            clearInterval(intervalId);
        };
    }, [props.apiEndpoint]);


    // --- 핵심 상태 판정 함수 (이 부분을 테스트해야 합니다!) ---
    const calculateDangerLevel = (amount: number, spike: boolean): DangerLevel => {
        if (amount >= CRITICAL_THRESHOLD && spike) {
            return 'PANIC';
        } else if (amount >= HIGH_THRESHOLD) {
            return 'WARNING';
        } else {
            return 'SAFE';
        }
    };

    // 데이터가 변경될 때마다 강제 계산을 실행하는 함수 (테스트 용이성 확보)
    const forceUpdateStatus = (newAmount: number, newSpike: boolean): LossData => {
        const level = calculateDangerLevel(newAmount, newSpike);
        return {
            timestamp: Date.now(),
            totalLossAmount: newAmount,
            lossSpikeDetected: newSpike,
            currentDangerLevel: level,
        };
    };

    return { 
        data, 
        calculateDangerLevel, 
        forceUpdateStatus, 
        // 상태를 강제 업데이트할 수 있는 Setter 함수도 노출하여 테스트 용이성을 높였습니다.
    };
};