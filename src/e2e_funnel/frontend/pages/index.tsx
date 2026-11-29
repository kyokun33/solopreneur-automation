import React, { useState } from 'react';
import LossScorecard from '../components/LossScorecard';
import DisclaimerGate from '../components/DisclaimerGate';
import PurchaseModule from '../components/PurchaseModule';

// Global State for Funnel Progression
type FunnelState = 'START' | 'LOSS_CALCULATED' | 'DISCLAIMER_CHECKED' | 'PURCHASE_COMPLETE';

const HomePage: React.FC = () => {
    const [funnelStage, setFunnelStage] = useState<FunnelState>('START');

    // 1. Loss Scorecard -> Stage Update
    const handleLossCalculated = (data: any) => {
        console.log("✅ Loss Scorecard Data Received:", data);
        setFunnelStage('LOSS_CALCULATED');
    };

    // 2. Disclaimer Gate -> Stage Update
    const handleDisclaimerPassed = () => {
        console.log("✅ Disclaimer Gate Passed!");
        setFunnelStage('DISCLAIMER_CHECKED');
    };
    
    // 3. Purchase Module: 최종 완료 상태는 자체적으로 처리

    return (
        <div className="min-h-screen bg-[#1D1D1F] text-white p-8">
            <header className="text-center mb-12">
                <h1 className="text-5xl font-extrabold text-white tracking-tight">고고플랙스 Anti-Loss Funnel 시뮬레이터</h1>
                <p className="text-lg text-[#CC3333] mt-2">당신의 현재 리스크를 분석하고, 법적 안정성을 확보하는 과정입니다.</p>
            </header>

            {/* 1. Loss Scorecard (Always visible first) */}
            <section className="mb-16">
                <LossScorecard onLossCalculated={handleLossCalculated} />
            </section>

            {/* 2. Disclaimer Gate (Visibility controlled by funnelStage) */}
            <section className={`${funnelStage === 'LOSS_CALCULATED' ? '' : 'hidden'} mb-16`}>
                <DisclaimerGate onPassed={handleDisclaimerPassed} />
            </section>

            {/* 3. Purchase Module (Visible only after gate passage) */}
            <section className={`${funnelStage === 'DISCLAIMER_CHECKED' ? '' : 'hidden'}`}>
                <PurchaseModule />
            </section>
        </div>
    );
};

export default HomePage;