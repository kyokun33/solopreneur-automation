import React, { useEffect } from 'react';
// 최근 생성된 컴포넌트 활용
import LossAlertBar from '../components/LossAlertBar'; 
// 새로 만든 상태 관리 로직 import
import { useFunnelState } from '../hooks/useFunnelState';

/**
 * Anti-Loss Funnel의 핵심 페이지.
 * 사용자가 콘텐츠에 접근하기 전에 경고 게이트를 거치도록 강제합니다.
 */
const AntiLossFunnelPage = () => {
    // 훅을 사용하여 상태와 로직을 가져옵니다. [근거: Self-RAG - Hooks Pattern]
    const { state, handleAgreement, simulateLossIncrease, mockExitFunction } = useFunnelState();

    useEffect(() => {
        // 페이지가 마운트되면(사용자가 접근하면) 초기 손실 시뮬레이션을 실행합니다.
        // 실제로는 사용자의 체류 시간을 측정해야 합니다. (Mock for now: 5분 경과 가정)
        simulateLossIncrease(5); 

        // 클린업 함수: 컴포넌트가 언마운트될 때 Funnel 이탈을 추적합니다.
        return () => {
            mockExitFunction('/anti-loss-funnel', 'Left');
        };
    }, []); // 마운트 시점 한 번만 실행

    // --- 1. Disclaimer Gate 로직 (핵심 방어벽) ---
    if (!state.hasViewedDisclaimer) {
        return <DisclaimerGate onAgree={handleAgreement} />;
    }

    // --- 2. Funnel 통과 후 콘텐츠 제공 ---
    return (
        <div className="anti-loss-container">
            {/* LossAlertBar는 항상 상단에 붙어 있어야 합니다. [근거: 지난 의사결정 로그] */}
            <LossAlertBar totalLoss={state.currentLossTotal} /> 

            <main className="content-wrapper">
                <h1>🔒 콘텐츠 접근 전, 필수 동의 절차를 거칩니다.</h1>
                <p>당신은 지금부터 '지식 손실 방어 시스템'에 대한 정보를 접하게 됩니다. 이 정보는 법적 책임과 직접 연결될 수 있습니다.</p>

                {/* Protected Content Area */}
                <div className="protected-content">
                    <h2>✅ [핵심 콘텐츠 시작] - Funnel 통과 성공</h2>
                    <p>축하합니다! 당신은 필수 법적 동의 과정을 완료했습니다. 이제부터는 데이터에 기반한 전문적인 정보를 받아보실 수 있습니다.</p>
                    {/* 여기에 실제 웹사이트 콘텐츠가 로드됩니다. */}
                </div>

            </main>
        </div>
    );
};


/**
 * DisclaimerGate 컴포넌트: 게이트 역할을 수행합니다. 
 * 사용자가 동의해야만 다음 단계로 나아갑니다.
 */
const DisclaimerGate = ({ onAgree }) => {
    // Mocking the detailed legal text (For MVP)
    const mockLegalText = `
        [경고] 본 콘텐츠는 일반적인 법률 자문이나 금융 컨설팅을 대체할 수 없습니다. 
        제공되는 모든 정보의 활용은 사용자(당신)의 판단과 책임 하에 이루어져야 합니다. 
        정보를 잘못 해석하여 발생하는 모든 손실, 시간적 지연, 재정적 피해는 전적으로 본인에게 귀속됩니다.
        따라서, 당신은 이 콘텐츠 접근에 앞서 위 내용을 충분히 인지하고 동의합니다. (필수)
    `;

    return (
        <div className="disclaimer-gate">
            {/* Warning Red 배경을 강제하여 긴급성 조성 [근거: 지난 의사결정 로그] */}
            <div className="warning-red-bg">
                <h3>🚨 접근 제한 구역 (ACCESS RESTRICTED)</h3>
                <p>본 콘텐츠는 법적 책임 및 재정적 손실과 직결된 고위험 지식입니다. 다음의 필수 동의 절차를 완료해야만 내용에 접근할 수 있습니다.</p>
                
                {/* 법적 경고 문구 */}
                <div className="legal-disclaimer">
                    <h4>⚠️ 중요 고지 사항 (Disclaimer)</h4>
                    <pre>{mockLegalText}</pre>
                </div>

                {/* 손실 카운터 위젯을 게이트에서도 보이게 하여 긴장감 유지 */}
                <LossAlertBar totalLoss={50000} /> 

                {/* 동의 버튼 로직 */}
                <button 
                    className="agreement-btn" 
                    onClick={() => {
                        const agreed = true; // Mock: 무조건 동의로 처리
                        onAgree(agreed);
                    }}
                >
                    ✅ 상기 모든 내용을 인지하고 법적 책임을 감수하며 콘텐츠에 접근합니다. (동의)
                </button>
            </div>
        </div>
    );
};

export default AntiLossFunnelPage;