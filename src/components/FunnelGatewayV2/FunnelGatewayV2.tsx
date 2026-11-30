// Anti-Loss Funnel Gateway V2.0 컴포넌트 (TypeScript, React)
import React, { useState, useEffect } from 'react';
import { FunnelProps, FunnelState } from '../../types/funnel-state';

const LegalWarningBanner: React.FC = () => (
    <div style={{ background: '#B30000', color: 'white', padding: '1rem', textAlign: 'center' }}>
        🚨 법적 고지: 본 정보는 일반적인 추정치이며, 최종 책임은 사용자에게 있습니다. 모든 데이터 출처 증명(Provenance)을 반드시 확인하세요. [근거: Anti-Loss Funnel 논리]
    </div>
);

const LossCounter: React.FC<{ lossAmount: number }> = ({ lossAmount }) => {
    // 이 컴포넌트는 실제 카운트업 애니메이션 로직이 들어가야 하지만, 여기서는 단순 표시로 대체합니다.
    return (
        <div style={{ fontSize: '3rem', color: '#CC3333', fontWeight: 'bold' }}>
            ${lossAmount.toLocaleString()} <span style={{ fontSize: '1rem', marginLeft: '5px' }}>Loss</span>
        </div>
    );
};

const FunnelGatewayV2: React.FC<FunnelProps> = ({ initialState, lossRatePerHour, onConversionComplete }) => {
    // 상태 관리를 위한 로컬 상태 정의
    const [state, setState] = useState<FunnelState>(initialState);
    const [timerSeconds, setTimerSeconds] = useState(3600); // 1시간 (시뮬레이션)

    // 타이머 및 리스크 업데이트 로직 (useEffect를 사용하여 생명주기 관리)
    useEffect(() => {
        if (state.step === 2 && timerSeconds > 0) {
            const intervalId = setInterval(() => {
                setTimerSeconds(prevTime => {
                    // 시간 경과에 따라 손실 금액을 누적 업데이트하는 로직
                    const newLossAmount = state.lossAmount + (lossRatePerHour / 3600) * 1; // 초당 계산 가정
                    setState(prevState => ({ ...prevState, lossAmount: Math.round(newLossAmount) }));
                    return prevTime - 1;
                });
            }, 1000);

            return () => clearInterval(intervalId);
        }
    }, [state.step, timerSeconds, lossRatePerHour, state.lossAmount]);


    // --- 사용자 액션 핸들러 ---

    const handleLegalConsent = (e: React.FormEvent) => {
        e.preventDefault();
        if (!state.isLegalConsentGiven) {
            setState(prev => ({ ...prev, isLegalConsentGiven: true, step: 3 }));
            // 법적 동의가 이루어지면 다음 단계로 진행 (State Transition)
        }
    };

    const handleDataSubmission = async () => {
        if (!state.isLegalConsentGiven || state.hasSubmittedData) return;

        // API 호출 시뮬레이션 (실제로는 await fetch(...)가 들어감)
        console.log("Submitting data...");
        await new Promise(resolve => setTimeout(resolve, 1500)); // 딜레이 추가

        if (Math.random() > 0.3) { // 성공 확률 70% 가정
            // Success State: 데이터가 유효하고 리스크를 극복함
            setState(prev => ({ ...prev, hasSubmittedData: true, step: 4 }));
            onConversionComplete(state.lossAmount * 0.8, 'success'); // 손실의 일부만 회피했다고 가정
        } else {
            // Error/Abandon State: 데이터 유효성 문제 또는 시간 초과로 실패
            setState(prev => ({ ...prev, hasSubmittedData: true, step: 5 }));
            onConversionComplete(state.lossAmount * 1.2, 'error'); // 손실이 더 커졌다고 가정
        }
    };

    // --- 렌더링 로직 (State Machine) ---

    const renderContent = () => {
        switch (state.step) {
            case 1: // 초기 단계: 법적 경고 및 동의 요청
                return (
                    <React.Fragment>
                        <LegalWarningBanner />
                        <div style={{ padding: '20px', borderBottom: '1px solid #eee' }}>
                            <h3>⚠️ Funnel Event 1: 리스크 인지 단계</h3>
                            <p>정확한 데이터 출처 증명(Provenance) 없이는, 당신의 잠재적 법적/금전적 손실은 계속 증가합니다.</p>
                        </div>
                    </React.Fragment>
                );
            case 2: // 법적 동의 단계 (Legal Check)
                return (
                    <div style={{ textAlign: 'center', padding: '30px' }}>
                        <h2>✅ 다음 단계를 진행하려면, 핵심 법적 고지 사항에 동의해야 합니다.</h2>
                        {/* 실제로는 체크박스와 전문적인 약관 텍스트가 필요함 */}
                        <button onClick={handleLegalConsent} disabled={state.isLegalConsentGiven}>
                            {state.isLegalConsentGiven ? '동의 완료됨' : '법적 고지 동의하기'}
                        </button>
                    </div>
                );
            case 3: // 데이터 입력 단계 (Data Input)
                return (
                    <div style={{ padding: '20px', borderBottom: '1px solid #eee' }}>
                        <h3>📊 Funnel Event 2: 리스크 추적 및 데이터 입력</h3>
                        <p>남은 시간: {Math.floor(timerSeconds / 60)}분 {timerSeconds % 60}초</p>
                        <LossCounter lossAmount={state.lossAmount} />
                        {/* 실제 Input Field들이 들어갈 공간 */}
                    </div>
                );
            case 4: // 성공/전환 완료 (Success)
                return <div style={{ color: 'green', fontSize: '2em' }}>✅ Mission Success! 법적 리스크를 극복하고 기회를 포착했습니다.</div>;
            case 5: // 실패/이탈 (Error/Abandon)
                return <div style={{ color: 'red', fontSize: '2em' }}>❌ Funnel Failed. 지금 행동하지 않으면 손실액이 더욱 커집니다!</div>;
            default:
                return null;
        }
    };

    // 최종 CTA 버튼 렌더링 로직
    const renderCta = () => {
        if (state.step === 1) {
            return <button onClick={() => setState(p => ({...p, step: 2}))}>다음 단계로 이동하기</button>;
        } else if (state.step === 3) {
             return (
                <button 
                    onClick={handleDataSubmission} 
                    disabled={!state.isLegalConsentGiven || state.hasSubmittedData}
                    style={{ padding: '16px', fontSize: '1.2rem' }} // Apple-style Padding 적용 [근거: Self-RAG]
                >
                    {state.hasSubmittedData ? "결과 처리 중..." : "🚀 리스크 회피 플랜 실행 및 데이터 제출"}
                </button>
            );
        } else {
            return null;
        }
    };

    // 메인 UI 렌더링 (전체적인 구조와 스타일 적용)
    return (
        <div style={{ maxWidth: '800px', margin: '50px auto', border: '1px solid #ddd', borderRadius: '12px', padding: '30px' }}>
            <h1>Funnel Gateway V2.0</h1>
            <p>현재 단계: {state.step === 1 ? '리스크 인지' : state.step === 2 ? '법적 검토' : '데이터 제출'} [근거: Self-RAG]</p>

            {/* 상태 변화에 따라 다른 콘텐츠 렌더링 */}
            <div style={{ minHeight: '200px', borderBottom: '1px solid #eee', paddingBottom: '20px' }}>
                {renderContent()}
            </div>

            {/* CTA 버튼과 최종 결과 처리 */}
            {!state.hasSubmittedData && renderCta()}

            <div style={{ marginTop: '30px', textAlign: 'center' }}>
                 {state.hasSubmittedData && (
                    <>
                        <h3>처리 완료</h3>
                        <p>최종 손실 금액 추정치: ${Math.round(state.lossAmount)}</p>
                        <button onClick={() => alert('최종 보고서가 생성됩니다.')} style={{ background: '#0066CC', color: 'white', padding: '10px 20px' }}>
                            최종 보고서 다운로드 (LTV 계산)
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

export default FunnelGatewayV2;