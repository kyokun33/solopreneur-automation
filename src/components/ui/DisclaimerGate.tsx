import React from 'react';
import { DisclaimerProps, AlertLevel } from '../../types/DisclaimerGate';

// Designer 스펙에 따른 컬러와 스타일 정의
const getStyleByLevel = (level: AlertLevel): { color: string; animationClass: string } => {
    switch (level) {
        case 'L1_Warning':
            return { color: '#FFA500', animationClass: 'animate-pulse' }; // Warning Accent
        case 'L2_Critical':
            return { color: '#CC3333', animationClass: 'bg-red-700/90 animate-shake' }; // Critical Accent
        case 'L3_Emergency':
            return { color: '#FF0000', animationClass: 'animate-flash' }; // System Error Color
        default:
            return { color: '#1A0303', animationClass: '' };
    }
};

/**
 * Disclaimer Gate 컴포넌트. 비디오 재생 시간에 따라 법적 위협 경고를 강제 노출합니다.
 * @param props - 현재 시간 및 총 길이 정보
 */
const DisclaimerGate: React.FC<DisclaimerProps> = ({ currentTimeSeconds, videoDurationSeconds }) => {
    // 1. 로직 검증: 시간이 지정된 구간(75% ~ 85%)에 들어왔는지 확인합니다.
    const currentPercentage = (currentTimeSeconds / videoDurationSeconds) * 100;

    if (!(currentPercentage >= 75 && currentPercentage <= 85)) {
        return null; // 해당 시간에 도달하지 않았다면 아무것도 렌더링하지 않음
    }

    // 2. 레벨 결정: 시간 구간에 따라 위협 레벨을 결정합니다. (Mock Logic)
    let alertLevel: AlertLevel = 'L1_Warning';
    if (currentPercentage >= 80 && currentPercentage <= 85) {
        alertLevel = 'L2_Critical'; // 가장 불안감이 높은 구간에서 최대 위협 발생
    } else if (currentPercentage < 76 && currentPercentage >= 75) {
        alertLevel = 'L1_Warning';
    }

    // 3. 스타일 및 메시지 준비
    const style = getStyleByLevel(alertLevel);
    const isCritical = alertLevel === 'L2_Critical';

    return (
        <div 
            style={{ 
                position: 'absolute', 
                top: 0, left: 0, right: 0, bottom: 0, zIndex: 50, 
                display: 'flex', alignItems: 'center', justifyContent: 'center' 
            }} 
            className={`transition-all duration-300 ${isCritical ? 'bg-red-900/80 backdrop-blur-sm' : 'bg-black/5'} pointer-events-auto`}
        >
            <div className="max-w-xl p-8 md:p-12 text-center shadow-2xl transform transition duration-700 scale-100">
                
                {/* 헤드라인 - 가장 강력한 공포 메시지 */}
                <h1 
                    style={{ color: style.color }} 
                    className={`text-4xl md:text-6xl font-extrabold mb-4 ${isCritical ? 'animate-pulse' : ''}`}
                    aria-live="assertive" // 스크린 리더에게 즉각적인 메시지임을 알림
                >
                    🚨 법적 고지: 당신의 데이터는 무한 책임에 노출될 수 있습니다.
                </h1>

                {/* 경고 문구 - 왜 위험한가? (공포 기반) */}
                <p className="text-lg md:text-xl text-gray-200 mb-8 border-l-4 pl-3" 
                    style={{ borderColor: style.color }}
                >
                    [⚠️ {alertLevel.replace('_', ' ')} 경고] 현재 시점의 AI 기술 활용은 법적 회색 지대(Grey Zone)에 존재합니다. 사소한 오해가 막대한 금전적, 개인적 손실로 이어질 수 있습니다. 
                </p>

                {/* CTA 위젯 (핵심 전환 장치) */}
                <button 
                    className={`w-full py-4 px-8 text-xl font-bold rounded-lg shadow-2xl transition duration-300 transform hover:scale-[1.02] ${isCritical ? 'bg-[#CC3333] hover:bg-[#AA2222]' : 'bg-[#1A0303] hover:bg-[#4a1b1b]'} text-white`}
                    onClick={() => console.log('CTA Clicked: Funnel 진입 유도')}
                >
                    ✅ 내 리스크 점수 확인하고 법적 불확실성을 제거하세요 (무료)
                </button>

            </div>
        </div>
    );
};

export default DisclaimerGate;