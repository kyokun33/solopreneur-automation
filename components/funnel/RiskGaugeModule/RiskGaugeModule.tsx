import React, { useState, useEffect, useCallback } from 'react';
import { RiskData, FunnelState, ModuleState } from './types';

// --- 상수 정의 (Designer 스펙 기반) ---
const CRITICAL_SCORE_THRESHOLD = 500; // 가상의 임계점: 이 점수를 넘으면 Critical
const LOSS_RATE_DEFAULT = 55;         // $55/hour 고정값 [근거: Self-RAG]

/**
 * RiskGaugeModule 컴포넌트: Anti-Loss Funnel의 핵심 리스크 시각화 장치.
 * 이 모듈은 상태 변화에 따라 사용자에게 극도의 불안감을 주입하는 것이 목표입니다.
 */
const RiskGaugeModule: React.FC<any> = ({ 
  initialData, 
  onCriticalTrigger 
}: { 
    initialData: RiskData; 
    onCriticalTrigger?: (score: number, id: string) => void 
}) => {
  // [근거: Self-RAG - 초기 상태] 카운트업 로직을 위한 useState 설정
  const [moduleState, setModuleState] = useState<ModuleState>({
    currentStatus: 'NORMAL',
    isAnimated: false,
    lossTotal: 0,
  });

  // 리스크 레벨에 따른 스타일 및 경고 메시지 결정 (Pure Logic)
  const determineLevel = useCallback((score: number): { level: FunnelState; message: string } => {
    if (score >= CRITICAL_SCORE_THRESHOLD * 1.2) {
      return { level: 'CRITICAL', message: "⚠️ 법적 리스크 임계점 초과! 즉각적인 조치가 필요합니다." };
    } else if (score >= CRITICAL_SCORE_THRESHOLD) {
      return { level: 'WARNING', message: "🚨 위험 경고: 현재 노출된 리스크가 심각한 수준입니다. 점검이 필요해요." };
    } else {
      return { level: 'NORMAL', message: "🔍 현재까지는 괜찮습니다. 하지만 방심은 금물입니다." };
    }
  }, []);

  // 1. 상태 변화 및 카운트업 로직 (Side Effect)
  useEffect(() => {
    const calculateLossTotal = initialData.lossRatePerHour * 2; // 예시: 2시간 기준 손실액 계산
    setModuleState(prev => ({ ...prev, lossTotal: calculateLossTotal }));

    // 리스크 점수 기반 상태 업데이트 및 트리거 확인
    const { level: newLevel, message: newMsg } = determineLevel(initialData.accumulatedRiskScore);
    
    if (newLevel !== moduleState.currentStatus) {
      setModuleState(prev => ({ ...prev, currentStatus: newLevel }));
    }

    // Critical 상태 도달 시 강제 Funnel 진입 유도 로직 [근거: CEO 지시]
    if (newLevel === 'CRITICAL' && onCriticalTrigger) {
        console.warn(`[RiskGauge] CRITICAL State Detected! Score: ${initialData.accumulatedRiskScore}. Triggering funnel.`);
        onCriticalTrigger(initialData.accumulatedRiskScore, initialData.criticalReferenceId || "UNKNOWN_ID");
    }

  }, [initialData, determineLevel, onCriticalTrigger]);


  // 2. 애니메이션 및 렌더링 로직 (View)
  const currentLevel = moduleState.currentStatus;
  const isCritical = currentLevel === 'CRITICAL';
  
  // 클래스명 동적 할당 (애니메이션 제어)
  const statusClasses = `p-6 rounded-xl shadow-2xl transition-all duration-500 ease-in-out ${currentLevel === 'CRITICAL' ? 'bg-[#CC3333]/10 border-4 border-[#CC3333] animate-shake' : currentLevel === 'WARNING' ? 'bg-yellow-50 border-l-8 border-yellow-500' : 'bg-white border border-gray-200'}`;

  return (
    <div className="max-w-xl mx-auto my-12 p-4" style={{ fontFamily: 'Inter, Pretendard', maxWidth: '600px' }}>
      {/* Risk Gauge Container */}
      <div className={statusClasses}>
        {/* H1 Headline 영역 - 글리치 효과 적용 대상 [근거: Designer Spec] */}
        <h1 
          className={`text-4xl font-bold mb-2 transition-all duration-300 ${isCritical ? 'text-[#CC3333]' : 'text-gray-900'}`}
          style={{ textShadow: isCritical ? `0 0 5px rgba(204, 51, 51, 0.8)` : 'none' }}
        >
          {isCritical ? '🚨 리스크 경고! (CRITICAL)' : '📊 리스크 게이지 점검'}
        </h1>

        <p className="text-lg text-gray-600 mb-6">
            당신의 잠재적 법률/금전적 노출 위험도를 실시간으로 측정합니다.
        </p>

        {/* 1. Loss Counter 위젯 (가장 중요) */}
        <div className="mb-8 p-4 bg-gray-50 rounded-lg border">
            <h2 className="text-sm font-semibold text-gray-700 mb-2">📈 예상 총 손실액 (Estimated Cost)</h2>
            {/* 카운트업되는 숫자를 시각적으로 강조 */}
            <p className={`text-5xl font-extrabold transition-all duration-300 ${isCritical ? 'text-[#CC3333]' : 'text-gray-900'}`}>
                ${moduleState.lossTotal.toLocaleString()} 
                <span className="text-2xl text-gray-500 ml-2">/ 예상 시간</span>
            </p>
        </div>

        {/* 2. 핵심 리스크 점수 표시 */}
        <div className={`p-4 rounded-lg mb-6 transition-all duration-300 ${isCritical ? 'bg-[#CC3333]/15 border-l-8 border-[#CC3333]' : 'border-l-4 border-blue-500'}`}>
            <div className="flex justify-between items-center">
                <span className="text-xl font-medium text-gray-700">누적 리스크 점수 (Score)</span>
                <span className={`text-3xl font-bold ${isCritical ? 'text-[#CC3333]' : 'text-blue-600'}`}>
                    {initialData.accumulatedRiskScore.toLocaleString()} <span>점</span>
                </span>
            </div>
        </div>

        {/* 3. Funnel 진입 유도 CTA (The Hook) */}
        <button 
          onClick={() => onCriticalTrigger && onCriticalTrigger(initialData.accumulatedRiskScore, initialData.criticalReferenceId || "")}
          className={`w-full py-4 text-lg font-bold rounded-xl transition-all duration-300 transform ${isCritical ? 'bg-[#FF4444] hover:scale-[1.02] shadow-red-500/50' : 'bg-blue-600 hover:bg-blue-700'} text-white`}
        >
          {isCritical 
            ? `🚨 즉시 리스크 점수 진단 받기 (필수)` 
            : '✅ 나만의 맞춤형 법적 리스크 보고서 확인하기'}
        </button>

      </div>
    </div>
  );
};

export default RiskGaugeModule;