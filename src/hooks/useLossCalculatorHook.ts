import { useCallback } from 'react';

// State Machine 정의
export type FunnelState = 'INITIAL' | 'LOSS_CALCULATED' | 'CRO_CHOICE' | 'CONVERTED';

interface LossData {
  lossScore: number; // 최종 손실 점수 $L$
  riskAreas: Array<{ areaName: string; lossValue: number }>; // 리스크 상세 영역
}

export const useLossCalculatorHook = (data: LossData) => {
  // 1. 로직 업데이트: State Machine 기반 흐름 관리
  const [funnelState, setFunnelState] = useState<FunnelState>('INITIAL');

  useEffect(() => {
    if (!data || !data.lossScore) return;

    // L 값 계산이 완료되면 CRO 선택 단계로 전환
    setFunnelState('LOSS_CALCULATED');
  }, [data]);

  // 2. 상태별 렌더링 로직 (여기서는 State만 관리하고, 컴포넌트에서 렌더링함)
  const handleLossCalculationComplete = useCallback(() => {
    if (funnelState === 'LOSS_CALCULATED') {
      setFunnelState('CRO_CHOICE'); // CRO 선택 단계로 진입
    } else if (!data?.lossScore) {
        // 데이터가 없으면 초기 상태 유지 또는 에러 처리
        console.error("Loss data required for Funnel Gateway.");
    }
  }, [funnelState, data]);

  return { funnelState, handleLossCalculationComplete };
};