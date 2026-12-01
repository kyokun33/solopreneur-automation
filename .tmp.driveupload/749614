import React, { useState, useCallback } from 'react';
// 가상의 API 호출 함수 (실제는 axios 등으로 대체)
const mockApiCall = async (payload: any): Promise<{ success: boolean, message: string, transaction_id: string }> => {
    console.log("Attempting to process payment with payload:", payload);
    return fetch('http://127.0.0.1:8000/api/v1/process_payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    }).then(response => {
        if (response.status === 403) {
            // 🚨 HTTP 403 Forbidden 처리
            throw new Error("ACCESS_FORBIDDEN");
        }
        if (!response.ok) {
             throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
    });
};

// 애니메이션 상태 관리 (간단한 UI로 대체)
const useAnimationState = () => {
    const [isShaking, setIsShaking] = useState(false);
    const [overlayVisible, setOverlayVisible] = useState(false);
    
    return { isShaking, setIsShaking, overlayVisible, setOverlayVisible };
};

export const DisclaimerGateTestComponent: React.FC = () => {
    const { isShaking, setIsShaking, overlayVisible, setOverlayVisible } = useAnimationState();
    
    const [consentUuid, setConsentUuid] = useState<string>(''); // 테스트를 위한 UUID 입력 필드
    const [isLoading, setIsLoading] = useState(false);

    // 🚨 법적 동의 확보 여부를 시뮬레이션하는 핸들러 (실제로는 API 호출로 유도됨)
    const handleLegalConsentAcquisition = useCallback(() => {
        setConsentUuid(`UUID-${Math.random().toString(36).substring(2, 14)}`);
        alert("✅ 법적 동의 UUID를 확보했습니다. 이제 결제를 진행할 수 있습니다.");
    }, []);

    // 🚨 메인 테스트 실행 함수
    const handlePaymentAttempt = useCallback(async () => {
        if (!consentUuid) {
            alert('❌ 먼저 [법적 고지 게이트]에서 동의 UUID를 확보해주세요.');
            return;
        }

        setIsLoading(true);
        setShaking(false);
        setOverlayVisible(false);
        
        try {
            const payload = {
                user_id: "mock-user-123",
                amount: 97.0, // 테스트 가격대 지정
                legal_consent_uuid: consentUuid,
            };

            const result = await mockApiCall(payload);
            alert(`✅ 성공! 트랜잭션 완료: ${result.transaction_id}`);
        } catch (error) {
            console.error("Payment failed:", error);
            // 🚨 실패 처리: Shake Animation 및 Dim Overlay 트리거
            setIsShaking(true);
            setOverlayVisible(true);
            alert(`🛑 트랜잭션 실패! 사유: ${error instanceof Error ? error.message : '알 수 없는 오류'}. 법적 동의가 필수입니다.`);
        } finally {
            setIsLoading(false);
            setTimeout(() => { 
                // 애니메이션 유지 시간 후 초기화 (UX 측면)
                setIsShaking(false);
                setOverlayVisible(false);
            }, 3000);
        }
    }, [consentUuid]);

    return (
        <div className={`p-8 max-w-md mx-auto ${isShaking ? 'animate-shake' : ''} ${overlayVisible && !isShaking ? 'bg-red-100/70 p-4 rounded mb-4 animate-pulse' : ''}`}>
            <h2 className="text-3xl font-bold text-gray-800 mb-6">💸 Mini-Diagnostic Report 결제 시뮬레이터</h2>

            {/* 법적 동의 게이트 섹션 */}
            <div className="mb-6 p-4 border border-yellow-500 bg-yellow-50 rounded-lg">
                <p className="text-sm font-semibold mb-2 text-gray-700">[필수] 법적 동의 확보 (Legal Gate)</p>
                <input 
                    type="text" 
                    value={consentUuid} 
                    onChange={(e) => setConsentUuid(e.target.value)} 
                    placeholder="UUID가 여기에 표시됩니다." 
                    className="w-full p-2 border rounded bg-white text-sm mb-3" 
                    disabled={isLoading}
                />
                <button 
                    onClick={handleLegalConsentAcquisition} 
                    disabled={isLoading}
                    className={`w-full py-2 rounded font-medium ${consentUuid ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-400 cursor-not-allowed'} transition`}
                >
                    {isLoading ? '처리 중...' : '법적 동의 UUID 확보 (클릭)'}
                </button>
            </div>

            <h3 className="text-xl font-semibold text-gray-700 mb-4">결제 시도</h3>
            <p className="mb-6 text-sm text-red-600 border-l-4 border-red-500 pl-2 py-1 bg-red-50">
                ⚠️ 현재 사용자의 손실 예상액: $55/hour (시간 경과에 따른 리스크)<br/>
                상품 가격: $97.0 (법적 동의 UUID가 없으면 결제 불가)
            </p>

            <button 
                onClick={handlePaymentAttempt} 
                disabled={isLoading || !consentUuid}
                className={`w-full py-3 text-lg rounded-xl font-extrabold transition duration-300 ${!consentUuid ? 'bg-gray-200 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 shadow-md'} disabled:opacity-50`}
            >
                {isLoading ? '시스템 처리 중... 잠시만 기다려 주세요.' : `결제 진행하기 (${consentUuid.substring(0, 8)}...)`}
            </button>

            {/* CSS 애니메이션 정의 (실제 프로젝트에서는 global CSS에 정의) */}
            <style jsx global>{`
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    20%, 60% { transform: translateX(-5px); }
                    40%, 80% { transform: translateX(5px); }
                }
                .animate-shake { animation: shake 0.8s cubic-bezier(.36,.07,.19,.97) both; transform: translate3d(0,0,0); }
            `}</style>
        </div>
    );