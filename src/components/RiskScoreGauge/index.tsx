import React, { useState, useEffect } from 'react';

// 리스크 레벨 정의 타입
type RiskLevel = 'low' | 'medium' | 'high' | 'initial';

interface GaugeProps {
  onRiskChange: (level: RiskLevel) => void; // 외부 상태 변경 핸들러
}

/**
 * 법적 불안감을 시각화하는 리스크 점수 게이지 컴포넌트.
 * API 호출을 모킹하고, 상태 변화에 따라 애니메이션을 트리거합니다.
 */
const RiskScoreGauge: React.FC<GaugeProps> = ({ onRiskChange }) => {
  const [riskLevel, setRiskLevel] = useState<RiskLevel>('initial');
  const [isLoading, setIsLoading] = useState(true);

  // 🚨 API 호출 모킹 로직 (비동기 데이터 수신 시뮬레이션)
  useEffect(() => {
    let currentRisk: RiskLevel = 'low';
    
    // 1. 초기 로딩 상태 설정
    setRiskLevel('initial');
    setIsLoading(true);

    // 2. 타이머를 사용하여 단계적 리스크 증가 시뮬레이션 (3초에 걸쳐 High로 상승)
    const timer = setTimeout(() => {
      // 1초 후: 초기 경고 (데이터 수집 과정 시작)
      currentRisk = 'medium';
      setRiskLevel('medium');
      onRiskChange(currentRisk);

      setTimeout(() => {
        // 2. 2초 후: 최대 위협 상태 도달 (Loss Aversion Peak)
        currentRisk = 'high';
        setRiskLevel('high');
        onRiskChange(currentRisk);
      }, 1000);

    }, 500); // 최초 로딩 지연 시간

    return () => clearTimeout(timer);
  }, [onRiskChange]);

  // 리스크 레벨별 스타일 및 애니메이션 정의 (핵심 UX 요소)
  const getLevelStyles = (level: RiskLevel) => {
    switch (level) {
      case 'high':
        return { 
          color: '#CC3333', // Loss Accent Color
          alertText: "🚨 무한 책임 노출! 즉각적인 조치가 필요합니다.", 
          gaugeWidthClass: 'w-full scale-[1.2] shadow-[0_0_50px_rgba(204,51,51,0.8)]',
          glitchEffect: 'animate-glitch-high' // CSS 애니메이션 클래스 가정
        };
      case 'medium':
        return { 
          color: '#FFC107', 
          alertText: "⚠️ 데이터 목적 제한 위반 리스크 감지. 점검이 필요합니다.", 
          gaugeWidthClass: 'w-[65%] shadow-lg',
          glitchEffect: 'animate-glitch-medium'
        };
      case 'low':
        return { 
          color: '#28A745', 
          alertText: "✅ 현재 리스크 레벨은 낮습니다. 하지만 방심은 금물합니다.", 
          gaugeWidthClass: 'w-[30%] shadow-md',
          glitchEffect: ''
        };
      case 'initial':
      default:
        return { 
          color: '#6C757D', 
          alertText: "데이터 분석 중... 잠시만 기다려주세요.", 
          gaugeWidthClass: 'w-0 scale-95 shadow-none',
          glitchEffect: ''
        };
    }
  };

  const styles = getLevelStyles(riskLevel);

  return (
    <div className={`p-8 bg-gray-900/70 border-2 ${styles.color === '#CC3333' ? 'border-red-600 animate-pulse' : 'border-gray-700'} rounded-xl shadow-2xl`}>
      <h2 className={`text-2xl font-bold mb-4 ${riskLevel !== 'initial' ? 'text-white' : 'text-gray-400'}`}>
        {styles.alertText}
      </h2>

      {/* 리스크 게이지 시각화 */}
      <div className="my-8 relative">
        <div className="absolute top-1/2 left-0 right-0 h-1 bg-gray-700 transform -translate-y-1/2 z-0"></div>
        <div 
          className={`relative z-10 transition-all duration-1000 ease-out ${styles.gaugeWidthClass} h-2 rounded-full`} 
          style={{ backgroundColor: styles.color }}
        ></div>
      </div>

      {/* 상세 리스크 설명 */}
      <p className="text-gray-300 mt-6 text-sm">
        현재 감지된 법적 위협 요소는 '출처 명시 의무 미준수'와 '목적 제한 원칙 위반 가능성'에 집중되어 있습니다. 
        이는 귀하의 비즈니스 모델이 현재 규제 환경에서 **무한 책임(Unlimited Liability)**을 질 수 있는 구조임을 의미합니다.
      </p>
    </div>
  );
};

export default RiskScoreGauge;