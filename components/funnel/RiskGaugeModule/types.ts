/**
 * RiskGaugeModule에서 사용되는 공통 데이터 타입 정의.
 * 모든 상태 변화는 명확한 타입을 통해 관리되어야 합니다. [근거: 코딩 원칙]
 */

export type FunnelState = 'NORMAL' | 'WARNING' | 'CRITICAL';

export interface RiskData {
  // 현재 시간당 예상 손실 비용 ($)
  lossRatePerHour: number; 
  // 사용자의 총 누적 리스크 점수 (가상의 Point/Score)
  accumulatedRiskScore: number; 
  // Funnel 진입을 강제할 핵심 데이터 (예: 법률 조항 번호, 관련 가이드 ID 등)
  criticalReferenceId?: string;
}

export interface RiskGaugeProps {
  /** 현재 리스크 데이터를 주입합니다. */
  initialData: RiskData;
  /** 초기 로딩 후 강제 전환을 유도하는 콜백 함수 (예: Funnel 진입 페이지로 라우팅) */
  onCriticalTrigger?: (score: number, id: string) => void;
}

export interface ModuleState {
    currentStatus: FunnelState;
    isAnimated: boolean; // 현재 애니메이션 중인지 여부
    lossTotal: number;   // 카운트업되는 최종 손실액
}