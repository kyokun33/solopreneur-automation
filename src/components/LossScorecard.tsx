import React, { useState, useMemo, useCallback } from 'react';

// --- Design Tokens (Self-RAG 기반) ---
const COLOR = {
  TEXT: '#1D1D1F', // --color-text-default
  LOSS_WARNING: '#CC3333', // --color-loss-warning
  BACKGROUND: '#FAFAFA',
};

interface LossInput {
  riskName: string;
  hoursLost: number; // 시간 손실 (시간)
  complianceScore: number; // 컴플라이언스 점수 (0~100)
}

// 상수 정의 (Self-RAG 기반)
const LOSS_RATE_PER_HOUR = 55; // $55/hour 고정값 [근거: Self-RAG]
const BASE_RISK_MULTIPLIER = 0.003; // 리스크 점수당 비용 가중치 (예시 값)

/**
 * 사용자의 입력에 따라 법적 손실을 계산하는 핵심 컴포넌트입니다.
 * 이 로직은 '손실 인지(Loss Awareness)'를 유도하도록 설계되었습니다.
 */
const LossScorecard: React.FC = () => {
  // 1. 상태 관리: 초기 리스크 요소를 정의합니다.
  const [risks, setRisks] = useState<LossInput[]>([
    { riskName: "데이터 저장 미비 (개인정보 유출)", hoursLost: 50, complianceScore: 40 },
    { riskName: "계약서 누락 및 법적 검토 부재", hoursLost: 30, complianceScore: 65 },
  ]);

  // 2. 계산 로직 (Memoization으로 성능 최적화)
  const { totalLossAmount, lossBreakdown } = useMemo(() => {
    let totalHoursLost = 0;
    let totalRiskCost = 0;
    
    // 시간 손실분 및 리스크 비용 합산
    risks.forEach(risk => {
      totalHoursLost += risk.hoursLost;
      // 컴플라이언스 점수가 낮을수록 (100-점수) 위험도가 높다고 가정하고 비용 산정
      const riskPenalty = (100 - risk.complianceScore) * BASE_RISK_MULTIPLIER; 
      totalRiskCost += Math.round(riskPenalty * 100) / 100; // 소수점 둘째 자리까지 반올림
    });

    // 최종 손실액 계산: (시간 손실분 * 시간당 비용) + 총 리스크 페널티
    const totalLossAmount = Math.round((totalHoursLost * LOSS_RATE_PER_HOUR + totalRiskCost) * 100) / 100;

    // Breakdown 구성
    const breakdown = {
      timeLoss: totalHoursLost * LOSS_RATE_PER_HOUR,
      riskPenalty: totalRiskCost,
      total: totalLossAmount,
    };

    return { totalLossAmount: totalLossAmount.toFixed(2), lossBreakdown: breakdown };
  }, [risks]); // risks가 변경될 때만 재계산

  // 3. 이벤트 핸들러 (상태 업데이트)
  const handleRiskChange = useCallback((index: number, field: keyof LossInput, value: any) => {
    setRisks(prevRisks => 
      prevRisks.map((risk, i) => 
        i === index ? { ...risk, [field]: value } : risk
      )
    );
  }, []);

  // --- JSX Render (컴포넌트 구조화) ---
  return (
    <section className="p-8 bg-white shadow-xl rounded-lg max-w-4xl mx-auto my-12">
      <h3 className="text-3xl font-bold mb-6 text-center" style={{ color: COLOR.TEXT }}>
        🚨 당신이 놓치고 있는 '보이지 않는' 법적 비용: Loss Scorecard 위젯
      </h3>

      {/* ⚠️ 경고 및 설명 문구 */}
      <div className="p-4 border-l-4 border-red-600 bg-red-50 text-sm mb-8">
        <p className="font-bold text-red-700">🚨 [경고] 이 수치는 가상 시뮬레이션 결과입니다. 하지만 이것이 당신의 가장 큰 위협을 깨닫게 할 것입니다.</p>
      </div>

      {/* 📊 핵심 결과 위젯 (Loss Counter 역할) */}
      <div className="text-center py-10 bg-red-50 rounded-xl mb-8 border border-red-200">
        <h4 className="text-xl font-semibold text-gray-700 mb-3">📈 예상 법적 손실액 (Estimated Legal Loss)</h4>
        <div className="inline-block p-6 bg-white rounded-lg shadow-inner">
          <p className="text-5xl font-extrabold tracking-tighter" style={{ color: COLOR.LOSS_WARNING }}>
            ${totalLossAmount} 
          </p>
          <p className="text-lg text-gray-600 mt-1">예상 최소 손실액 (Minimum Estimated Loss)</p>
        </div>
      </div>

      {/* 📊 상세 Breakdown */}
      <div className="grid md:grid-cols-2 gap-8 mb-12">
        {/* Time Loss Card */}
        <div className="p-6 border rounded-lg bg-gray-50 shadow-sm">
          <h5 className="text-xl font-semibold text-blue-700 mb-2">⏰ 시간 손실 비용 (Time Loss)</h5>
          <p className="text-3xl font-bold" style={{ color: '#1E90FF' }}>${lossBreakdown.timeLoss.toFixed(2)}</p>
          <p className="text-sm text-gray-500 mt-1">누적된 비효율적인 운영 시간에서 발생하는 비용입니다.</p>
        </div>
        {/* Risk Penalty Card */}
        <div className="p-6 border rounded-lg bg-gray-50 shadow-sm">
          <h5 className="text-xl font-semibold text-red-700 mb-2">🛡️ 규제 리스크 페널티 (Compliance Risk)</h5>
          <p className="text-3xl font-bold" style={{ color: COLOR.LOSS_WARNING }}>${lossBreakdown.riskPenalty.toFixed(2)}</p>
          <p className="text-sm text-gray-500 mt-1">미확인 법적/규제 준수 실패로 인한 잠재적 벌금액입니다.</p>
        </div>
      </div>

      {/* 📝 리스크 입력 섹션 (Interactive Part) */}
      <div className="mt-12 border p-6 rounded-lg bg-white shadow-md">
        <h4 className="text-xl font-semibold mb-4 text-gray-800">🔍 당신의 리스크를 진단해 보세요.</h4>
        {risks.map((risk, index) => (
          <div key={index} className="border p-4 rounded-md mb-4 bg-yellow-50/50">
            <label className="block text-sm font-medium text-gray-700">{index + 1}. {risk.riskName}</label>
            <div className="flex gap-6 mt-2 items-center">
              <div className='flex-1'>
                <label htmlFor={`hours-${index}`} className="block text-xs font-medium text-gray-500">예상 시간 손실 (시간):</label>
                <input 
                    type="number" 
                    id={`hours-${index}`} 
                    value={risk.hoursLost} 
                    onChange={(e) => handleRiskChange(index, 'hoursLost', parseFloat(e.target.value))} 
                    className="mt-1 block w-full border border-gray-300 rounded-md p-2"
                />
              </div>
              <div className='flex-1'>
                <label htmlFor={`score-${index}`} className="block text-xs font-medium text-gray-500">컴플라이언스 점수 (0~100):</label>
                <input 
                    type="range" 
                    id={`score-${index}`} 
                    min="0" max="100" step="1" 
                    value={risk.complianceScore} 
                    onChange={(e) => handleRiskChange(index, 'complianceScore', parseInt(e.target.value))} 
                    className="mt-2 w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <p className='text-right text-sm font-mono'>{risk.complianceScore}%</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default LossScorecard;