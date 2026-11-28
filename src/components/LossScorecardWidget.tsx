import React, { useMemo } from 'react';
import { useLossDetector, DangerLevel } from '../hooks/useLossDetector';

// 임시 상수 정의 (실제로는 config 파일에서 가져와야 함)
const API_ENDPOINT = '/api/loss-detector'; 

/**
 * Loss Scorecard 위젯의 메인 컴포넌트.
 * 이 컴포넌트는 현재 위기 상태에 따라 UI를 동적으로 변경합니다.
 */
export const LossScorecardWidget: React.FC = () => {
    // Hook을 통해 데이터와 로직을 가져옵니다.
    const { data, calculateDangerLevel } = useLossDetector({ 
        apiEndpoint: API_ENDPOINT 
    });

    // Danger Level에 따른 스타일 및 애니메이션 정의 (이 부분을 테스트해야 합니다!)
    const getStyleForLevel = (level: DangerLevel) => {
        switch(level) {
            case 'PANIC':
                return { color: '#CC3333', filterClass: 'red-overload-filter' }; // 빨간색 과부하 필터 적용
            case 'WARNING':
                return { color: '#FF9900', filterClass: 'yellow-warning-filter' }; 
            case 'SAFE':
            default:
                return { color: '#1D1D1F', filterClass: '' };
        }
    };

    const style = useMemo(() => getStyleForLevel(data.currentDangerLevel), [data.currentDangerLevel]);

    // ⚠️ 사이렌 사운드 로직 (실제 오디오 API 연동 필요)
    const playSirenSound = () => {
        if (data.currentDangerLevel === 'PANIC') {
            console.warn("🚨 SIRENE ACTIVATED! Loss Scorecard Peak Panic State Detected!");
            // 실제 구현: <audio src="/siren.mp3" autoPlay loop /> 또는 Web Audio API 사용
        } else {
            // 사운드 정지 로직 (매우 중요)
        }
    };

    React.useEffect(() => {
        playSirenSound();
    }, [data.currentDangerLevel]);


    return (
        <div className={`loss-scorecard ${style.filterClass}`} style={{ color: style.color }}>
            <h1>Loss Scorecard</h1>
            {/* 1. 핵심 데이터 시각화 */}
            <div className="loss-counter">
                <h2>$ {data.totalLossAmount.toLocaleString()}</h2> {/* 카운트업 애니메이션 필요 */}
                <p>Estimated Cost of Inaction</p>
            </div>

            {/* 2. 위기 경고 메시지 (공포 자극) */}
            <div className={`alert-box ${style.filterClass}`} style={{ border: `3px solid ${style.color}` }}>
                <h3>⚠️ {data.currentDangerLevel} State Detected!</h3>
                <p>지금 당장 리스크를 관리하지 않으면, 예상 손실액이 계속 증가합니다.</p>
            </div>

            {/* 3. CTA (최종 목표) */}
            <button className="cta-button" style={{ backgroundColor: '#CC3333' }}>
                Loss Risk 진단 및 안전장치 확보하기 (클릭!)
            </button>
        </div>
    );
};
export { LossScorecardWidget };