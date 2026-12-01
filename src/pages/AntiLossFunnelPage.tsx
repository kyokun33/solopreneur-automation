import React, { useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
// 🚨 중요한 의존성: DisclaimerGate와 LossCounter는 인터랙션이 복잡하므로 클라이언트 컴포넌트로 분리하고 서버 측 렌더링을 비활성화해야 합니다.
const DynamicDisclaimerGate = dynamic(() => import('../components/DisclaimerGate').then(mod => mod.DisclaimerGate), { ssr: false });
const LossCounterComponent = dynamic(() => import('../components/LossCounter'), { ssr: false });

// Anti-Loss Funnel의 전역 상태를 관리하는 Context가 필요합니다. (실제로는 separate context 파일에서 정의)
interface FunnelContextType {
    isDisclaimerAgreed: boolean;
    lossTotal: number;
    updateState: (key: 'disclaimer' | 'loss', value: any) => void;
}

// 임시 Context Provider 역할을 하는 Component (실제 프로젝트에서는 별도 파일로 분리)
const FunnelProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [state, setState] = useState<FunnelContextType>({
        isDisclaimerAgreed: false,
        lossTotal: 0,
        updateState: (key, value) => {
            setState(prev => ({ ...prev, [key]: value }));
        }
    });

    return (
        <FunnelContext.Provider value={state}>
            {children}
        </FunnelContext.Provider>
    );
};

// Funnel Context 정의 (실제 프로젝트에서는 별도 파일로 분리)
const FunnelContext = React.createContext<FunnelContextType | undefined>(undefined);


/**
 * Anti-Loss Funnel MVP 페이지 컴포넌트입니다. 
 * 법적 리스크 인지 -> 손실 계산 -> 결제 유도로 이어지는 전체 흐름을 제어합니다.
 */
const AntiLossFunnelPage: React.FC = () => {
    // Context를 사용해야 하므로 useFunnelContext Hook이 필요하지만, MVP 단계에서는 임시로 Context Provider 래핑만 합니다.
    const contextValue = React.useContext(FunnelContext);
    if (!contextValue) return <div>Error: FunnelProvider must wrap this page.</div>;

    const { isDisclaimerAgreed, lossTotal } = contextValue;


    // [1단계] Disclaimer Gate가 동의되지 않았다면, 다른 로직은 모두 차단합니다.
    if (!isDisclaimerAgreed) {
        return (
            <div className="min-h-screen bg-red-900/5 p-8 text-white flex items-center justify-center">
                <h1 className="text-4xl font-bold tracking-wide">[!] 법적 동의 필수: Funnel 진입 전, 서비스 이용 약관 및 리스크 고지(Disclaimer Gate)에 반드시 서명해야 합니다.</h1>
                <p className='mt-2 text-lg opacity-80'>이 단계는 당신의 책임 소재를 명확히 하는 핵심 방어 장치입니다.</p>
            </div>
        );
    }

    // [2단계] 손실 계산 로직을 트리거하는 버튼 (가정)
    const handleCalculateLoss = useCallback(() => {
        console.log("Calculating loss...");
        // 실제로는 API 호출이 발생하며, 여기서 서버로부터 초기 Loss Total 데이터를 받습니다.
        // 성공적으로 받을 경우 Context의 lossTotal 상태를 업데이트해야 합니다.
        contextValue.updateState('loss', 123456); // 임시 값 설정
    }, [contextValue]);

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8">
            <header className='text-center py-12'>
                {/* 🚨 경고 레드톤 적용 지점 */}
                <h1 className="text-5xl font-extrabold text-[#CC3333] tracking-tighter animate-pulse">
                    ⚠️ 데이터 무결성 리스크 노출: 당신의 비즈니스는 지금 위험합니다.
                </h1>
                <p className='mt-4 text-2xl text-gray-700'>이 서비스를 이용하기 전에, 잠재적 손실과 법적 책임을 정확히 인지해야 합니다.</p>
            </header>

            {/* 🛡️ Disclaimer Gate 컴포넌트 (Context 상태가 이미 동의했다고 가정하고 넘어옴) */}
            <section className="py-16 border-b border-gray-200">
                <h2 className="text-3xl font-bold mb-8 text-center">Step 1. 법적 책임 고지 (Disclaimer Gate Checkpoint)</h2>
                {/* 실제 DisclaimerGate 컴포넌트가 여기에서 Context를 업데이트했을 것입니다. */}
                <div className='max-w-3xl mx-auto p-6 bg-yellow-50 border-l-4 border-[#CC3333] shadow-md'>
                    <p className="text-lg text-gray-700">✅ 법적 동의가 완료되었습니다. 이제 잠재적 손실을 정량화할 차례입니다.</p>
                </div>
            </section>

            {/* 📉 핵심 전환 장치: Loss Counter */}
            <section className="py-20 text-center">
                <h2 className="text-4xl font-bold mb-10">Step 2. 예상 손실액 정량화 (Loss Scorecard)</h2>
                <div className='max-w-lg mx-auto p-8 bg-gray-100 rounded-xl shadow-2xl border-4 border-[#CC3333]/50'>
                    <p className="text-xl text-gray-600 mb-4">🚨 법적/기술적 리스크로 인한 예상 손실액:</p>
                    {/* LossCounter 컴포넌트가 Context의 lossTotal을 받아 카운트업합니다. */}
                    <LossCounterComponent currentLoss={lossTotal} /> 
                </div>
            </section>

            {/* 💰 Call To Action (CTA) & Pricing Section */}
            <section className="py-24 bg-gray-50 text-center">
                 <h2 className="text-3xl font-bold mb-6">Step 3. 손실 방어 솔루션 도입</h2>
                <p className="text-xl text-gray-700 mb-12">이 예상 손실액을 막기 위해, 지금 즉시 시스템 안정화 서비스를 구매해야 합니다.</p>

                {/* 가격 티어 테이블 (Hardcoded) */}
                <div className='flex justify-center space-x-8'>
                    {[97, 197, 497].map(price => (
                        <div key={price} className='w-64 bg-white p-8 rounded-lg shadow-xl border-t-4 border-[#CC3333] hover:scale-[1.02] transition duration-300'>
                            <p className="text-sm text-gray-500">Basic Plan</p>
                            <h3 className="text-4xl font-extrabold mt-1">${price}</h3>
                            <p className='my-4 text-lg'>{price === 97 ? '최소 방어' : price > 197 ? '완벽 대비' : '프리미엄 보증'}</p>
                            {/* 최종 CTA: 손실액을 언급하며 구매를 유도 */}
                            <button className="w-full py-3 mt-6 bg-[#CC3333] text-white font-bold rounded-lg hover:bg-red-700 transition">
                                지금 ${price}로 리스크 차단 및 보증 신청하기 🛡️
                            </button>
                        </div>
                    ))}
                </div>
            </section>

             {/* 🛑 시스템 오류 시뮬레이션 섹션 (테스트 용) */}
             <section className="py-20 bg-red-50 border-t-4 border-[#CC3333]/70">
                <h2 className="text-3xl font-bold mb-8 text-center">⚠️ 시스템 오류 발생 시뮬레이션</h2>
                <p className='mb-6 text-gray-700'>만약 API 연결이 끊기거나 서버에 오류가 발생한다면?</p>
                {/* 이 컴포넌트가 에러 발생 시 공포감 증폭 인터랙션을 보여줘야 합니다. */}
                <SystemErrorSimulator /> 
            </section>

        </div>
    );
}

export default AntiLossFunnelPage;