import React from 'react';
import { useCycle } from '@/hooks/useCycle'; // 가상의 애니메이션 훅 사용 가정

interface RiskGaugeWidgetProps {
  score: number; // props로 점수를 받아와서 표시
}

const RiskGaugeWidget: React.FC<RiskGaugeWidgetProps> = ({ score }) => {
  // 이 부분은 실제 구현 시 Framer Motion 등의 라이브러리를 사용하여 0에서 Score까지 카운트업되는 애니메이션을 적용해야 합니다. (Self-RAG 근거)
  const gaugeColor = score > 10 ? 'bg-[#CC3333]' : score > 5 ? 'bg-yellow-600' : 'bg-green-500';

  return (
    <div className="p-8 bg-white shadow-2xl rounded-xl border-t-4 border-[#CC3333] max-w-lg mx-auto">
      <h2 className="text-xl font-bold text-center mb-6 text-[#1D1D1F]">🔥 당신의 잠재적 리스크 점수</h2>
      
      {/* 시각적 게이지 컨테이너 */}
      <div className="relative w-full h-32 flex items-end justify-center">
        {/* 🚨 근거: 애니메이션을 위해 배경과 현재 값 레이어를 분리합니다. */}
        <div 
            className={`absolute bottom-0 left-0 transition-all duration-[1500ms] ease-out ${gaugeColor}`} 
            style={{ width: `${(score / 15) * 100}%`, height: '90%' }}
        ></div>
        {/* 가상의 게이지 눈금 표시 (옵션) */}
      </div>

      <div className="text-center mt-4">
        <p className="text-6xl font-extrabold tracking-tight text-[#CC3333] transition-all duration-700 ease-out animate-countup">
          {score.toFixed(1)} / 15
        </p>
      </div>
    </div>
  );
};

export default RiskGaugeWidget;