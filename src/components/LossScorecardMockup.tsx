// LossScorecardMockup.tsx: Anti-Loss Funnel의 핵심 컴포넌트입니다. 
// 이 컴포넌트는 'useLossCalculator' 훅으로부터 현재 손실 상태를 받아와, 
// 그에 맞는 시각적 공포(Visual Panic)와 애니메이션을 동적으로 구현합니다.

import React from 'react';
// NOTE: f:\1인기업\src\hooks\useLossCalculator에서 정의된 훅을 사용한다고 가정합니다.
// 실제 프로젝트에서는 이 경로를 정확하게 맞춰야 합니다.
import { useLossCalculator, LossState } from '../hooks/useLossCalculator';

// --- Mockup용 더미 데이터 및 로직 시뮬레이션 ---
// 개발 테스트 목적으로 상태 변화를 강제할 수 있는 props를 추가합니다.
interface LossScorecardProps {
  currentState?: 'INITIAL' | 'PROGRESSING' | 'CRITICAL';
}

/**
 * @description 고고플랙스의 핵심 Anti-Loss Funnel 시각화 위젯. 
 * 상태(State)에 따라 디자인 시스템 토큰을 적용하여 사용자의 행동을 유도합니다.
 * @param props - 현재 강제할 Loss State ('INITIAL', 'PROGRESSING', 'CRITICAL')
*/
const LossScorecardMockup: React.FC<LossScorecardProps> = ({ currentState = 'CRITICAL' }) => {

  // 1. UseHook 시뮬레이션 (실제 로직은 이 훅에서 가져와야 함)
  // 실제로는 useLossCalculator(params)를 호출하지만, Mockup에서는 상태만 제어합니다.
  const calculateLoss = () => ({
    totalLoss: 543200, // 예시 금액 (원화 단위로 가정)
    lossPercentage: '18.5%',
    currentState: currentState as LossState,
    isCritical: currentState === 'CRITICAL',
    timeLossMinutes: 90,
    riskCostAmount: 453200, // 리스크 비용이 가장 큰 비중을 차지하게 연출
  });

  const { totalLoss, lossPercentage, currentState: currentLossState, isCritical } = calculateLoss();

  // --- 공통 스타일 정의 (Anti-Loss Funnel 원칙 적용) ---
  const getContainerClasses = () => {
    if (currentLossState === 'CRITICAL') return "bg-[#F0D7D9] border-4 border-[#CC3333] shadow-[0_12px_30px_rgba(204,51,51,0.4)] animate-pulse";
    if (currentLossState === 'PROGRESSING') return "bg-[#FFF8F6] border-l-4 border-[#FFB347] shadow-[0_8px_20px_rgba(255,179,71,0.1)]";
    return "bg-white border-b-2 border-gray-200 shadow-lg";
  };

  const getLossColor = () => {
    if (isCritical) return "text-[#CC3333] font-extrabold animate-shake"; // 경고색 강조
    if (currentLossState === 'PROGRESSING') return "text-amber-600 font-bold";
    return "text-[#1D1D1F] font-semibold";
  };

  // 2. 컴포넌트 렌더링 로직
  return (
    <div className={`p-8 max-w-xl mx-auto rounded-xl transition-all duration-500 ${getContainerClasses()}`}>
      
      {/* A. 헤드라인 및 상태 경고 영역 */}
      <div className="text-center mb-12">
        <h2 
          className={`text-sm tracking-widest uppercase px-4 py-1 rounded-full transition-all duration-500 ${currentLossState === 'CRITICAL' ? 'bg-[#CC3333]/80 text-white animate-pulse shadow-xl' : currentLossState === 'PROGRESSING' ? 'bg-yellow-100 text-amber-700' : 'bg-blue-50 text-[#0066CC]'} mb-4`}>
          {currentLossState === 'CRITICAL' ? "🚨 CRITICAL WARNING: 손실 임계치 초과" : currentLossState === 'PROGRESSING' ? "⚠️ Warning: 위험 수준 감지" : "✅ Initial Assessment"}
        </h2>
        <p className="text-2xl text-[#1D1D1F] font-light">현재 귀하의 재정적/시간적 손실 규모를 측정합니다.</p>
      </div>

      {/* B. 핵심 Loss Scorecard 위젯 (가장 중요한 부분) */}
      <div className="border-y py-8 mb-10 relative overflow-hidden">
        <p className="text-xl text-gray-500 mb-3">총 예상 손실액</p>
        <div className={`text-[4rem] sm:text-[6rem] transition-all duration-700 ${getLossColor()} animate-scale`}>
          {totalLoss.toLocaleString('ko-KR')}원 
          <span className="text-3xl ml-2 text-gray-500">({lossPercentage})</span>
        </div>
        <p className={`mt-4 text-lg ${getLossColor()}`}>
            당신이 지금 당장 방치하고 있는 금액입니다.
        </p>

        {/* 손실 Breakdown 섹션 (투명성 확보 원칙) */}
        <div className="mt-12 pt-6 border-t border-gray-200">
          <h3 className="text-xl font-bold mb-4 text-[#1D1D1F]">손실 상세 분석 (Loss Breakdown)</h3>
          <p className="mb-4 text-sm text-gray-600"><strong>공식: 손실 = 시간 * 가치 + 리스크 비용</strong></p>

          {/* Loss Time Section */}
          <div className="flex justify-between items-center mb-3">
            <span className="text-md font-medium text-[#1D1D1F]">⏱️ 시간 손실분 (Time-Loss)</span>
            <span className={`text-lg ${currentLossState === 'CRITICAL' ? 'text-[#CC3333]' : ''}`}>{Math.floor(totalLoss * 0.4).toLocaleString('ko-KR')}원</span>
          </div>

          {/* Loss Risk Section (가장 크게 강조) */}
          <div className="flex justify-between items-center mb-6">
            <span className="text-md font-medium text-[#1D1D1F]">💸 리스크 비용 (Risk Cost)</span>
            <span className={`text-lg ${currentLossState === 'CRITICAL' ? 'text-[#CC3333]' : ''}`}>{Math.floor(totalLoss * 0.6).toLocaleString('ko-KR')}원</span>
          </div>

           {/* 시각적 그래프 Placeholder */}
          <div className="mt-8 h-2 bg-gray-100 rounded-full relative">
            <div style={{ width: '40%' }} className={`h-full ${currentLossState === 'CRITICAL' ? 'bg-[#CC3333]' : 'bg-blue-500'} transition-all duration-700`}></div>
            <div style={{ width: '60%' }} className={`h-full ${currentLossState === 'CRITICAL' ? 'bg-[#CC3333]/90' : 'bg-red-400'} transition-all duration-700`}></div>
          </div>
        </div>
      </div>

      {/* C. CTA 및 Action Funnel */}
      <div className="text-center pt-8">
        <p className={`text-lg font-bold mb-6 ${currentLossState === 'CRITICAL' ? 'text-[#CC3333]' : 'text-[#1D1D1F]'}`}>
            이 손실을 되돌릴 수 있는 유일한 방법은 행동입니다.
        </p>

        {/* 버튼 문구의 변화가 핵심 */}
        <button 
          className={`w-full py-4 text-xl font-bold rounded-lg transition-all duration-300 transform hover:scale-[1.02] shadow-xl ${currentLossState === 'CRITICAL' 
            ? 'bg-[#CC3333] hover:bg-[#b82e2e] border-b-4 border-opacity-50' // Critical State
            : currentLossState === 'PROGRESSING' ? 'bg-amber-500 hover:bg-amber-600' : 'bg-[#0066CC] hover:bg-blue-700' // Initial/Progressing
          } text-white`}
        >
          {currentLossState === 'CRITICAL' ? "🛑 손실 방지 계획 수립 및 즉시 진단받기" : 
           currentLossState === 'PROGRESSING' ? "⏳ 추가 리스크 분석 보고서 다운로드하기" : 
           "💡 무료 재무/시간 진단 받기"}
        </button>

        <p className="mt-6 text-sm text-gray-500">
          (CTA는 법적 동의 게이트(Disclaimer Gate)를 거쳐야 합니다.)
        </p>
      </div>

    </div>
  );
};

export default LossScorecardMockup;