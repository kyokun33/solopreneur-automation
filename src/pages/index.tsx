import React, { useState } from 'react';
import RiskScoreGauge from '../components/RiskScoreGauge';
import DisclaimerGate from '../components/DisclaimerGate';

/**
 * 메인 프로토타입 페이지: 리스크 게이지와 법적 고지(Funnel)를 결합합니다.
 */
const HomePage: React.FC = () => {
  // 1. 리스크 레벨 상태 관리 (Gauge에서 발생한 변화를 받음)
  const [currentRiskLevel, setCurrentRiskLevel] = useState<'initial' | 'low' | 'medium' | 'high'>('initial');

  // Gauge의 위험도가 변경될 때마다 이 핸들러가 호출됨.
  const handleRiskChange = (level: 'low' | 'medium' | 'high') => {
    setCurrentRiskLevel(level);
    console.log(`[Funnel State Update]: Risk Level set to ${level}`);
  };

  // 2. 게이지 상태에 따라 Disclaimer Gate의 CTA를 제어해야 함 (논리적 흐름)
  const isHighRisk = currentRiskLevel === 'high';

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8 sm:p-12">
      {/* Hero Section: 불안감 유발의 시작점 */}
      <header className="text-center py-16 mb-10 max-w-3xl mx-auto">
        <h1 className="text-5xl font-extrabold text-red-400 mb-4 [letter-spacing: -2px]">
          당신의 데이터, 정말 안전하다고 생각하십니까?
        </h1>
        <p className="text-gray-300 text-xl">
          AI 시대의 법적 규제와 무한 책임 구조는 당신이 모르는 사이 이미 작동하고 있습니다.
          **지금 당장 리스크 점수를 확인하세요.**
        </p>
      </header>

      {/* 1단계: 핵심 리스크 게이지 (위협 인식 유도) */}
      <div className="max-w-4xl mx-auto mb-12">
        <RiskScoreGauge onRiskChange={handleRiskChange} />
      </div>

      {/* 2단계: Disclaimer Gate (행동 강제 및 Funnel 진입) */}
      <div className="max-w-3xl mx-auto">
        <DisclaimerGate 
          onAccept={() => {
            // High Risk 상태일 때만 다음 단계(구매 유도)를 활성화하는 로직을 구현해야 함.
            if (currentRiskLevel === 'high') {
              alert("🎉 리스크 수용 및 $27 진단 페이지로 이동합니다. 이제 구매 버튼이 활성화됩니다!");
              // 실제로는 /checkout?step=tripwire 로 라우팅되어야 함.
            } else {
               alert("🛑 경고: 현재 리스크 레벨이 충분히 높지 않아 다음 단계로 진행할 수 없습니다.");
            }
          }} 
        />
      </div>

      {/* 푸터/Footer Area (추가 정보 및 법적 근거) */}
      <footer className="max-w-3xl mx-auto mt-20 text-center text-gray-600 border-t border-gray-800 pt-8">
        <p className="text-sm">[법적 고지]: 본 페이지의 모든 데이터는 가상의 시뮬레이션이며, 실제 법률 자문을 대체할 수 없습니다.</p>
      </footer>
    </div>
  );
};

export default HomePage;