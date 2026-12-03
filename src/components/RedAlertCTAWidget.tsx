import React, { useState, useEffect, useCallback } from 'react';

// --- Interfaces for Type Safety (Codari Style) ---
interface RiskLevelProps {
  level: number; // 0 to 100
}

interface WidgetProps {
  isVisible: boolean; // Controls forced visibility by API/State
  riskLevel: number | null; // Current calculated risk percentage
  onClickAction: (riskScore: number) => void; // Callback for Funnel entry
}

/**
 * RedAlertCTAWidget Component: Anti-Loss Funnel Core Widget.
 * - Mobile-First 및 반응형 디자인 준수.
 * - 위험 레벨에 따라 동적 스타일링 및 애니메이션 적용.
 */
const RedAlertCTAWidget: React.FC<WidgetProps> = ({ 
  isVisible, 
  riskLevel, 
  onClickAction 
}) => {

  // [Self-Correction]: Risk Level이 없거나 가시성이 꺼지면 아무것도 하지 않도록 안전장치 마련.
  if (!isVisible || riskLevel === null) {
    return null;
  }

  const currentRisk = riskLevel; // Assume this is a percentage (0-100)

  // [Logic]: 위험 레벨에 따른 동적 스타일링 및 애니메이션 제어
  const getDynamicStyle = useCallback(() => {
    let colorClass: string;
    let fontSizeMultiplier: number;
    let pulseIntensity: number; // 0 to 1 for animation scale/opacity

    if (currentRisk > 85) {
      // Critical Alert Zone: 강한 공포 유발
      colorClass = 'bg-[#CC3333] shadow-red-700/70';
      fontSizeMultiplier = 1.2; // 더 크게, 압박감을 주기 위해
      pulseIntensity = 1.5; // 가장 강력하게 깜빡임
    } else if (currentRisk > 60) {
      // Warning Zone: 경고 및 주의 환기
      colorClass = 'bg-[#FF8C00] shadow-orange-700/70';
      fontSizeMultiplier = 1.1;
      pulseIntensity = 1.2;
    } else {
      // Normal/Low Risk Zone: CTA를 비활성화하거나 최소한의 경고만 유지 (MVP에서는 일단 강한 위험 레벨에 집중)
      colorClass = 'bg-gray-700';
      fontSizeMultiplier = 1.0;
      pulseIntensity = 1.0;
    }

    return { colorClass, fontSizeMultiplier, pulseIntensity };
  }, [currentRisk]);


  const dynamicStyle = getDynamicStyle();

  // [Effect]: 위험 레벨 변화에 따른 애니메이션 클래스 적용 (실제 CSS/Tailwind에서 구현)
  const containerClasses = `
    p-6 md:p-10 transition-all duration-300 ease-in-out transform 
    ${dynamicStyle.colorClass} text-white rounded-xl shadow-2xl 
    flex flex-col items-center justify-center space-y-4 
    animate-[pulse_1s_infinite]`; // 기본 애니메이션

  // [Effect]: 동적으로 글자 크기 조절 (Tailwind의 text-XX 클래스 조정 필요)
  const headlineClasses = `text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight ${dynamicStyle.fontSizeMultiplier > 1 ? 'scale-[1.02]' : ''}`;

  // [Handler]: CTA 클릭 시 Funnel 진입 로직 실행
  const handleCTA = () => {
    if (onClickAction) {
      onClickAction(currentRisk); // 리스크 점수를 함께 전달하여 후속 페이지에 활용
    }
  };


  return (
    <div 
      className={containerClasses} 
      style={{ transform: `scale(${dynamicStyle.pulseIntensity})` }}
    >
      {/* Headline: 가장 큰 공포 메시지를 전달하는 부분 */}
      <h1 className={`${headlineClasses}`}>
        ⚠️ 즉시 점검 필요! 당신의 예상 리스크는 {currentRisk}%입니다.
      </h1>

      {/* Subtext: 불안감을 고조시키는 설명 텍스트 */}
      <p className="max-w-xl text-center text-lg sm:text-xl">
        이 수치는 사소한 오해에서 비롯된 **법적 손실 공포**를 시각화한 것입니다. 방심은 곧 책임입니다. [근거: 지난 의사결정 로그]
      </p>

      {/* CTA Button: Funnel 진입을 강제하는 핵심 버튼 */}
      <button 
        onClick={handleCTA} 
        className="w-full py-4 px-8 text-xl font-bold uppercase tracking-wider 
                   bg-white text-[#CC3333] rounded-lg shadow-inner hover:bg-gray-100 transition duration-200"
      >
        내 리스크 점수 확인 및 법적 방어책 보기 (클릭)
      </button>

      {/* Hidden API Test Area Placeholder */}
      <div className="hidden">
          {/* 이 영역은 비디오 플레이어의 특정 시점(75-85%)에서 강제로 마운트되어야 함. */}
          {/* 실제 구현 시, useVideoPlaybackMonitor 훅이 detectWindow()를 호출하여 isVisible=true를 설정해야 합니다. */}
      </div>
    </div>
  );
};

export default RedAlertCTAWidget;