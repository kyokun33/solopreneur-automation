import React, { useState } from 'react';
import LossScorecard from '../components/LossScorecard';
import DisclaimerGateway from '../components/DisclaimerGateway';
import PricingFunnel from '../components/PricingFunnel';
import { ConversionState } from '../types';

// 초기 상태 정의 (이게 모든 것의 시작점)
const INITIAL_STATE: ConversionState = {
    diagnosis: null, // 아직 진단 없음
    consentGiven: false, // 동의 안 함
};

/**
 * 핵심 컴포넌트: Loss Scorecard -> Gateway -> Pricing Funnel 흐름을 제어합니다.
 */
export default function E2ELossFunnel() {
    const [currentState, setCurrentState] = useState<ConversionState>(INITIAL_STATE);

    // 1단계 완료 핸들러: 진단 결과를 받아 상태 업데이트
    const handleDiagnosisComplete = (result: any) => { // 'any'는 임시 방편입니다. 타입을 수정해야 합니다.
        console.log("--- [STEP 1 COMPLETE] Loss Scorecard Diagnosis ---");
        setCurrentState(prev => ({ ...prev, diagnosis: result }));
    };

    // 2단계 완료 핸들러: 동의 여부를 받아 상태 업데이트 (게이트 통과)
    const handleConsentChange = (isConsented: boolean) => {
        console.log("--- [STEP 2 COMPLETE] Disclaimer Gateway ---");
        setCurrentState(prev => ({ ...prev, consentGiven: isConsented }));
    };

    return (
        <div className="min-h-screen bg-gray-100 py-12">
            <header className="text-center mb-12 p-4">
                <h1 className="text-5xl font-extrabold text-red-800">🔥 Loss Mitigation Funnel E2E Test</h1>
                <p className="text-xl text-gray-600 mt-2">진단 $\rightarrow$ 법적 동의 $\rightarrow$ 전환 (End-to-End Critical Path)</p>
            </header>

            <main className="space-y-16 max-w-4xl mx-auto">
                {/* 1. Loss Scorecard Stage */}
                <section id="loss-scorecard">
                    <LossScorecard onDiagnosisComplete={handleDiagnosisComplete} />
                </section>

                {/* 2. Disclaimer Gateway Stage */}
                <section id="disclaimer-gateway">
                    <DisclaimerGateway initialState={currentState} onConsentChange={handleConsentChange} />
                </section>

                {/* 3. Pricing Funnel Stage (최종 목표) */}
                <section id="pricing-funnel">
                    <PricingFunnel state={currentState} />
                </section>
            </main>

            <footer className="text-center mt-16 p-4 text-gray-500 border-t">
                E2E 테스트 환경 구축 완료. 다음 단계는 실제 API 연동 및 백엔드 통합입니다. ⚙️
            </footer>
        </div>
    );
}