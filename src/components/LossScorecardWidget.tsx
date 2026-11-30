import React, { useState } from 'react';
import { useLossCalculator, CalculationInput } from '../hooks/useLossCalculator';

/**
 * 🚨 Loss Scorecard 위젯: Anti-Loss Funnel 핵심 시각화 컴포넌트
 * 이 컴포넌트는 useLossCalculator의 상태 변화에 따라 UI가 업데이트됩니다.
 */
const InitialState = () => (
    <div className="text-center py-10 border-b mb-8">
        <p className="text-xl text-gray-600">진단을 시작하여 당신이 직면한 잠재적 손실을 계산하세요.</p>
    </div>
);

const LossScorecardWidget: React.FC = () => {
  // 훅 사용: 상태 머신 로직에 의존합니다.
  const { breakdown, calculateLossScore, initialState } = useLossCalculator();
  
  // Local State: Mock Input Data
  const [hours, setHours] = useState(2);
  const [days, setDays] = useState(1);

  // 💡 버튼 클릭 시 상태 변화 (State Transition) 발생
  const handleCalculate = () => {
    const inputData: CalculationInput = {
      initialHoursLost: hours,
      riskPerHour: 55, // Self-RAG 기반 고정값 $55/hour [근거: Self-RAG]
      potentialDelayDays: days,
    };

    // 계산 로직 호출 -> 내부 상태(breakdown) 업데이트 및 UI 리렌더링 유발
    calculateLossScore(inputData);
  };

  const displayLoss = breakdown?.calculatedFinalLoss || initialState();

  return (
    <div className="max-w-4xl mx-auto p-8 bg-white shadow-2xl rounded-xl border border-red-100">
      {/* 🔴 Loss Score Display Area */}
      <div className={`text-center mb-12 py-8 ${breakdown ? 'bg-[#FFF3F3]' : ''} transition duration-500`}>
        <h2 className="text-xl text-gray-700 mb-4">🚨 당신의 예상 비용 (Estimated Cost)</h2>
        {/* 이 부분이 핵심 전환 장치입니다. */}
        <p className={`text-6xl font-extrabold ${breakdown ? 'text-[#CC3333] animate-pulse' : 'text-gray-500'}`}>
          ${displayLoss.toLocaleString()}
        </p>
        <p className="text-lg text-gray-500 mt-2">Potential Loss Score (예상 총 손실액)</p>
      </div>

      {/* 🔢 Input & Action Area */}
      <div className="grid md:grid-cols-3 gap-8 items-end mb-16 p-6 bg-gray-50 rounded-lg border">
        <div>
            <label htmlFor="hours" className="block text-sm font-medium text-gray-700">시간 손실분 (Hours Lost)</label>
            <input 
                type="number" 
                id="hours" 
                value={hours} 
                onChange={(e) => setHours(parseFloat(e.target.value))} 
                className="mt-1 block w-full border border-gray-300 rounded-md p-2 focus:ring-[#CC3333] focus:border-[#CC3333]"
            />
        </div>
        <div>
            <label htmlFor="days" className="block text-sm font-medium text-gray-700">지연 예상 일수 (Days)</label>
            <input 
                type="number" 
                id="days" 
                value={days} 
                onChange={(e) => setDays(parseFloat(e.target.value))} 
                className="mt-1 block w-full border border-gray-300 rounded-md p-2 focus:ring-[#CC3333] focus:border-[#CC3333]"
            />
        </div>
        <button 
          onClick={handleCalculate} 
          disabled={!hours || !days}
          className={`w-full py-3 rounded-lg text-white font-bold transition duration-200 ${breakdown ? 'bg-[#CC3333] hover:bg-red-700' : 'bg-gray-400 cursor-not-allowed'}`}
        >
          ⚠️ 손실 계산 및 진단 실행하기
        </button>
      </div>

       {/* 📉 Loss Breakdown Display (Transition Result) */}
       {breakdown && (
            <div className="mt-10 p-6 bg-[#FEEAEA] border-l-4 border-[#CC3333] shadow-inner">
                <h3 className="text-xl font-bold text-[#CC3333] mb-4">✅ 상세 손실 분석 (Loss Breakdown)</h3>
                <p className="mb-2 flex justify-between items-center">
                    <span>초기 예상 손실분 (시간 기반):</span> 
                    <span className="font-semibold">${breakdown.initialLoss.toLocaleString()}</span>
                </p>
                <p className="mb-4 flex justify-between items-center border-b pb-2">
                    <span>추가 리스크 비용 (지연/데이터 미활용):</span> 
                    <span className="font-semibold text-yellow-700">${breakdown.inputDataRiskCost.toLocaleString()}</span>
                </p>
                <div className="flex justify-between items-center pt-2">
                    <span className="text-lg font-bold">총 예상 손실액:</span> 
                    <span className="text-3xl font-extrabold text-[#CC3333]">${breakdown.calculatedFinalLoss.toLocaleString()}</span>
                </div>
            </div>
      )}

    </div>
  );
};

export default LossScorecardWidget;