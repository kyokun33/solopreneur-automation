import React, { useState, useEffect } from 'react';
import LossCounterWidget from './LossCounterWidget';
import TimerDisplay from './TimerDisplay';

// API 호출을 시뮬레이션하는 더미 함수 (실제로는 axios/fetch 사용)
const fetchFunnelData = async () => {
    console.log("Fetching Funnel data from Mock API...");
    await new Promise(resolve => setTimeout(resolve, 500)); // API Latency 모킹
    // 실제로는 f:\1인기업\backend\api_v2.py /api/v2/funnel_data 를 호출합니다.
    return {
        lossData: { currentLossScore: 876.54, potentialFutureLossRate: 55.0 },
        funnelStatus: { remainingDays: 12 }
    };
};

const FunnelGatewayComponent: React.FC = () => {
    const [data, setData] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchFunnelData().then(setData).finally(() => setIsLoading(false));
    }, []);

    if (isLoading) return <div>⚙️ Funnel Data Loading...</div>;
    if (!data) return <div>❌ Funnel Gateway Data Error. API Check Required.</div>;

    const { lossData, funnelStatus } = data;

    // A/B 테스트 가설에 따라 CTA 카피를 동적으로 변경하는 로직 (핵심 변수 통합 지점)
    const getCtaCopy = () => {
        if (!funnelStatus.is_free_trial_available) {
            return "무료 진단 기회가 종료되었습니다. 유료 보고서를 요청해주세요.";
        }
        // A/B 테스트 가설 2 (구체적 피해 시뮬레이션형) 카피가 기본값이 될 수 있음.
        return `지금 바로 ${funnelStatus.remainingDays}일 내의 리스크를 측정하고, 예상 손실액을 최소화하세요.`;
    };

    return (
        <div className="funnel-gateway-container">
            {/* 1. Loss Awareness: 핵심 전환 장치 */}
            <div style={{ marginBottom: '30px' }}>
                <h3>🚨 당신의 현재 리스크 노출 점수</h3>
                <LossCounterWidget initialValue={lossData.current_loss_score} />
            </div>

            {/* 2. Urgency/Scarcity Trigger */}
            <div style={{ marginBottom: '40px' }}>
                <TimerDisplay initialDays={funnelStatus.remainingDays} />
            </div>

            {/* 3. CTA Button (핵심 액션) */}
            <button className="cta-primary" onClick={() => console.log("CTA Clicked!")}>
                ✅ {getCtaCopy()}
            </button>
        </div>
    );
};

export default FunnelGatewayComponent;