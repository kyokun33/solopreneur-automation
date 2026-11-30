/**
 * ⚙️ useLossCalculator Hook: Anti-Loss Funnel 상태 머신 로직
 * @description 사용자의 입력 데이터(Input Data)를 기반으로 최종 손실 Score를 계산하고, 그 과정을 추적합니다.
 */
import { useState, useCallback } from 'react';

// 타입 정의 (TypeScript Strictness 유지)
export interface LossBreakdown {
  initialLoss: number; // 시작점의 예상 손실액 (예: 시간 기반)
  inputDataRiskCost: number; // 입력 데이터/서비스 미사용 리스크 비용
  calculatedFinalLoss: number; // 최종 계산된 총 손실액
}

export interface CalculationInput {
    // 사용자가 진단 과정에서 제공하는 핵심 변수들
    initialHoursLost: number; 
    riskPerHour: number;        // 시간당 손실 리스크 (예: $55/hr)
    potentialDelayDays: number; // 지연으로 인한 추가 위험 일수
}

/**
 * @returns {LossBreakdown, [number]} 계산된 손실 Breakdown과 최종 Score.
 */
export const useLossCalculator = () => {
  const [breakdown, setBreakdown] = useState<LossBreakdown | null>(null);

  /**
   * 핵심 로직: Loss Funnel State Transition Function
   * 이 함수는 모든 비즈니스 로직을 캡슐화합니다.
   */
  const calculateLossScore = useCallback((input: CalculationInput) => {
    // 1. 초기 손실 계산 (Initial Loss - 시간 기반)
    // Initial Loss = Hours Lost * Risk Per Hour
    const initialLoss = input.initialHoursLost * input.riskPerHour;

    // 2. 추가 리스크 비용 계산 (Potential Delay / Input Data Impact)
    // 여기서는 단순화하여 지연 일수에 따른 고정 페널티를 부여합니다.
    const delayPenalty = input.potentialDelayDays * 500; // 임의의 리스크 상수 $500/day

    // 3. 최종 손실 계산 (Final Loss)
    const finalLoss = initialLoss + delayPenalty;

    const result: LossBreakdown = {
      initialLoss: Math.round(initialLoss),
      inputDataRiskCost: Math.round(delayPenalty),
      calculatedFinalLoss: Math.round(finalLoss),
    };

    setBreakdown(result);
    return finalLoss;
  }, []);

  // 초기 로드 시 더미 데이터로 테스트 실행 (진단 시작 전)
  const useInitialState = useCallback(() => {
    if (!breakdown) {
      return 0; // 계산 이전 상태는 0으로 간주
    }
    return breakdown.calculatedFinalLoss;
  }, [breakdown]);

  return {
    breakdown,
    calculateLossScore,
    initialState: useInitialState
  };
};