import React from 'react';
import { useFunnelStage } from '../../hooks/useFunnelStage'; // 훅 임포트
// Mock 컴포넌트들 (실제 구현 필요)
const GlitchEffect: React.FC<{ active: boolean }> = ({ active }) => <div className={`glitch ${active ? 'active' : ''}`}>...</div>;
const WarningPulse: React.FC<{ intensity: number }> = ({ intensity }) => <div className={`pulse pulse-${intensity}`} />;

const AntiLossFunnelPage: React.FC = () => {
    // 훅을 사용하여 현재 Funnel 상태를 가져옵니다.
    const { currentState, previousState } = useFunnelStage('INIT_LOAD');

    // 🚨 핵심 로직: 상태 변화에 따른 애니메이션 활성화/비활성화를 결정합니다.
    const isGlitching = ['INIT_LOAD', 'LEGAL_GATE'].includes(currentState) || !!previousState;
    const pulseIntensity = currentState === 'SUCCESS_CTA' ? 3 : (currentState === 'INPUT_REQUEST' ? 2 : 1);

    // $lossTotal$ 값 계산 및 상태에 따라 경고 레드를 강조하는 로직이 들어갑니다.
    // const { lossTotal } = useLossCalculation(); 

    return (
        <div className="funnel-container">
            {/* 전역 Glitch 효과 적용 */}
            <GlitchEffect active={isGlitching} />
            
            {/* Top Bar: Warning Pulse 위치 */}
            <header>
                <WarningPulse intensity={pulseIntensity} />
            </header>

            <main className="funnel-content">
                <h1>Anti-Loss Funnel Core</h1>
                
                {/* 상태별 콘텐츠 렌더링 (핵심) */}
                {currentState === 'INIT_LOAD' && <p>1. 초기 위험 인지 단계입니다.</p>}
                {currentState === 'INPUT_REQUEST' && <p>2. 데이터 입력을 요청하며, 잠재적 손실액 계산 중입니다.</p>}
                {currentState === 'LEGAL_GATE' && (
                    <div className="legal-gate">
                        <h2>🚨 법적 책임 고지 게이트 🚨</h2>
                        <p className="warning-red">이 단계의 동의가 필수입니다. ({/* Disclaimer Modal 위치 */})</p>
                    </div>
                )}
                {currentState === 'SUCCESS_CTA' && <p>3. 최종 CTA 도달. 행동하지 않으면 손실 위험이 지속됩니다.</p>}

                {/* Loss Counter 위젯 (상태에 따라 데이터 바인딩) */}
                <div className="loss-counter">
                    손실 예상액: <span className="warning-red">$12,345.67</span>
                </div>
            </main>
        </div>
    );
};

export default AntiLossFunnelPage;