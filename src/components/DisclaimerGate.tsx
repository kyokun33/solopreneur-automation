import React from 'react';

interface DisclaimerGateProps {
  onAccept: () => void; // 동의 버튼 클릭 시 호출될 로직
}

/**
 * 법적 고지 (Disclaimer Gate) 컴포넌트. 
 * 사용자의 심리적 방어기제를 무력화하고, 제품 구매를 '최소한의 안전장치'로 포지셔닝합니다.
 */
const DisclaimerGate: React.FC<DisclaimerGateProps> = ({ onAccept }) => {

  return (
    <div className="p-8 bg-yellow-900/70 border-2 border-red-600 rounded-xl shadow-[0_0_30px_rgba(255,0,0,0.4)] mt-12">
      <h3 className="text-xl font-bold text-white mb-3 flex items-center">
        <span className="mr-2 text-red-400">⚠️</span> 법적 고지 및 책임 동의 (Disclaimer Gate)
      </h3>
      <p className="text-gray-200 mb-6 text-sm">
        본 서비스는 일반적인 정보 제공을 목적으로 하지 않습니다. AI 규제 변화와 1인 기업 운영의 특성상, 사용자가 생성하거나 활용하는 모든 콘텐츠는 **최종적으로 사용자 본인의 책임** 하에 법적 위험(Liability)을 가집니다.
      </p>

      {/* 핵심 불안 요소 강조 */}
      <div className="bg-red-900/50 p-4 border-l-4 border-red-600 mb-8">
        <h4 className="text-lg font-bold text-yellow-300 mb-2">🚨 주의: 무한 책임 구조</h4>
        <p className="text-sm text-gray-300">
          만약 귀하의 데이터가 법적 목적을 벗어나 사용되거나(목적 제한 원칙 위반), 출처 명시 의무를 지키지 못할 경우, 발생하는 모든 손실은 서비스 이용과 무관하게 사용자에게 전가됩니다. 
        </p>
      </div>

      <div className="flex justify-between items-center pt-4 border-t border-gray-700">
        <button 
          onClick={() => alert("거절됨. Funnel 진입 불가.")}
          className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition duration-200 cursor-not-allowed"
          disabled
        >
          진행 취소 (위험 감수)
        </button>

        <button 
          onClick={onAccept}
          className="px-8 py-3 bg-[#CC3333] text-white font-bold rounded-lg hover:bg-red-700 transition duration-200 shadow-xl transform hover:scale-[1.02]"
        >
          ✅ 리스크 수용 및 다음 단계 진행 ($27 진단 시작)
        </button>
      </div>
    </div>
  );
};

export default DisclaimerGate;