import React, { useState, useCallback } from 'react';
// 정의한 서비스 모듈을 사용합니다.
import { handleAntiLossError, FailurePayload } from '../services/anti-loss-error-handler';

/**
 * Anti-Loss Funnel의 핵심 컴포넌트입니다. 
 * 모든 트랜잭션은 여기서 에러 핸들링과 리다이렉트를 거칩니다.
 */
const AntiLossFunnelCore: React.FC = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [errorPayload, setErrorPayload] = useState<FailurePayload | null>(null);

    // 🚀 핵심 트랜잭션 시뮬레이터 (API 호출을 대체)
    const runCriticalTransaction = useCallback(async () => {
        setIsLoading(true);
        setErrorPayload(null);
        console.log("Attempting critical transaction...");

        try {
            // 가상의 API 호출 로직입니다. 
            await new Promise((resolve, reject) => setTimeout(() => {
                const shouldFail = Math.random() < 0.7; // 70% 확률로 실패하도록 설정 (테스트 목적)
                if (shouldFail) {
                    // 시뮬레이션된 API 에러 발생 (403을 유발하는 가짜 Error 객체 생성)
                    const mockError = new Error("API Key Invalid or Access Denied."); 
                    reject(mockError);
                } else {
                    resolve({ success: true, data: "Transaction successful." });
                }
            }, 1500));

        } catch (error) {
            // 🚨 에러 발생! 계약 모듈을 호출하여 실패를 표준화합니다.
            const mockError = error as Error;
            const payload = await handleAntiLossError(mockError, 'payment_gateway');
            setErrorPayload(payload);

        } finally {
            setIsLoading(false);
        }
    }, []);


    // 🛑 에러 발생 시 리다이렉트 및 애니메이션 처리 로직 (가장 중요한 부분)
    const handleFailure = useCallback(() => {
        if (!errorPayload) return;

        console.warn(`🚨 Failure Detected: ${errorPayload.statusCode} - Triggering Anti-Loss Flow.`);
        
        // 1. [강제 시각 효과 트리거]
        // 실제로는 CSS 클래스나 라이브러리(예: Three.js, React Spring)를 사용하여 Glitch/Flicker 효과를 적용합니다.
        console.log("--- VISUAL ALERT ---");
        console.log(`[Glitch Effect Triggered]: WARNING RED & Flicker applied for ${errorPayload.flowId}.`);

        // 2. [법적 게이트 리다이렉트]
        if (errorPayload.flowId === 'REDIRECT_REQUIRED') {
            alert("🚨 시스템 에러 발생: 법적 고지 게이트로 강제 이동합니다.");
            console.log(`[Redirecting to Disclaimer Gate]: ${errorPayload.legalDisclaimer}`);
            // 실제 환경에서는 <Link href="/disclaimer-gate" /> 등을 사용해야 합니다.
        }

    }, [errorPayload]);


    return (
        <div style={{ padding: '40px', fontFamily: 'Inter, sans-serif' }}>
            <h1>🛡️ Anti-Loss Funnel Core Test</h1>
            <p>이 영역은 모든 핵심 트랜잭션의 성공과 실패를 통제합니다. [근거: Designer QA Spec v1.0]</p>

            <button 
                onClick={runCriticalTransaction} 
                disabled={isLoading || !!errorPayload}
                style={{ padding: '16px 40px', borderRadius: '12px', cursor: isLoading ? 'not-allowed' : 'pointer' }}
            >
                {isLoading ? '⚙️ 트랜잭션 처리 중...' : `핵심 트랜잭션 실행 (실패 테스트 권장)`}
            </button>

            {/* 🔴 실패 상태 UI 영역 */}
            {errorPayload && (
                <div style={{ border: '2px solid #CC3333', padding: '20px', margin: '20px 0', backgroundColor: '#FFF0F0' }}>
                    <h2>❌ 트랜잭션 실패!</h2>
                    <p><strong>[법적 경고]</strong> {errorPayload.userMessage}</p>
                    <p style={{ color: '#CC3333', fontWeight: 'bold' }}>{errorPayload.legalDisclaimer}</p>
                    <button onClick={handleFailure} style={{ marginTop: '15px' }}>
                        법적 고지 게이트로 이동 (강제 실행)
                    </button>
                </div>
            )}

             {/* ✅ 성공 상태 UI 영역 */}
            {!errorPayload && !isLoading && (
                 <div style={{ padding: '20px', borderLeft: '4px solid green' }}>
                     이곳에 정상적인 트랜잭션 성공 피드백이 표시됩니다.
                 </div>
             )}
        </div>
    );
};

export default AntiLossFunnelCore;