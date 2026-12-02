// src/app/page.tsx
import { DisclaimerGateProvider, useDisclaimerGate } from "@/context/DisclaimerGateContext";
import React from "react";

/**
 * Funnel의 핵심 로직을 담는 Wrapper 컴포넌트.
 * 이 컴포넌트는 동의 상태를 확인하여 내용을 렌더링할지 결정합니다.
 */
const AntiLossLandingPageContent = () => {
    // Context Hook 사용: 시스템이 현재 법적 동의 여부를 알고 있음.
    const { agreement } = useDisclaimerGate();

    if (!agreement.hasAgreed) {
        // [강제 흐름] 1단계: 동의 게이트 화면만 보여준다.
        return <div className="min-h-[80vh] flex items-center justify-center p-8 bg-red-50 border-b border-red-200">
            <DisclaimerGateScreen />
        </div>;
    }

    // [강제 흐름] 2단계: 동의가 완료된 경우에만 본 콘텐츠(Loss Scorecard)를 보여준다.
    return (
        <main className="min-h-[80vh]">
            <div className="container mx-auto p-4 max-w-5xl">
                {/* 1. Hero Section: Loss Hook */}
                <section className="text-center py-20">
                    <h1 className="text-6xl font-extrabold text-gray-900 mb-4">
                        당신의 데이터, <span className="text-[#CC3333]">지금도 손실</span> 중입니다.
                    </h1>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                        AI 결과물의 법적 안전성 검증은 선택이 아닌 필수 생존 전략입니다.
                    </p>
                </section>

                {/* 2. 핵심 기능 섹션: Loss Counter (동의 후 활성화) */}
                <section className="py-16 border-b">
                    <h2 className="text-3xl font-bold text-center mb-8">현재 예상 손실 분석</h2>
                    {/* 실제 구현 시, 이 컴포넌트는 Agreement가 true일 때만 렌더링되어야 합니다. */}
                    <LossScorecardWidget />
                </section>

                 {/* 3. CTA / Pricing Section (동의 후 활성화) */}
            </div>
        </main>
    );
};


/**
 * Disclaimer Gate 컴포넌트: 동의를 받기 위한 최소한의 UI와 로직만 담는다.
 */
const DisclaimerGateScreen = () => {
    // Context Hook을 사용하여 handleAgreement 함수에 접근합니다.
    const { agreement, handleAgreement } = useDisclaimerGate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!agreement.hasAgreed) {
            try {
                // Context의 API 호출 로직을 실행합니다.
                await handleAgreement("landing-page-cta"); 
                alert("✅ 법적 동의가 완료되었습니다! 이제 본 서비스에 접근할 수 있습니다.");
                // 실제로는 리다이렉트(window.location.href)를 통해 페이지 전체가 리프레시되며 상태가 반영되어야 합니다.
            } catch (error) {
                console.error("Submission Failed:", error);
                alert(`❌ ${error instanceof Error ? error.message : '알 수 없는 오류'} - 다시 시도해 주세요.`);
            }
        }
    };

    return (
        <form onSubmit={handleSubmit} className="max-w-md mx-auto p-8 bg-white shadow-xl rounded-lg border-t-4 border-[#CC3333]">
            <h2 className="text-3xl font-bold mb-6 text-gray-800">⚠️ 필수 법적 고지 및 동의</h2>
            <p className="mb-6 text-gray-700">{`고고플랙스 서비스를 사용하기 전에, 귀하는 다음 내용을 모두 숙지하고 동의해야 합니다. (필수)`}</p>

            {/* 실제 체크리스트 구현 필요 */}
            <div className="space-y-4 mb-8">
                <label className="flex items-start space-x-3 text-gray-700">
                    <input type="checkbox" required /> <span>저는 고고플랙스의 서비스가 제공하는 모든 결과물이 법적 보증을 하지 않음을 이해합니다.</span>
                </label>
                 <label className="flex items-start space-x-3 text-gray-700">
                    <input type="checkbox" required /> <span>저는 이 서비스를 통해 발생할 수 있는 손실 위험(Loss Aversion)을 인지하고 자발적으로 사용에 동의합니다.</span>
                </label>
            </div>

            <button 
                type="submit" 
                className={`w-full py-3 rounded-lg text-white font-bold transition duration-200 ${agreement.hasAgreed ? 'bg-green-600' : 'bg-[#CC3333] hover:bg-red-700'} disabled:opacity-50`}
                disabled={agreement.hasAgreed}
            >
                {agreement.hasAgreed ? "✅ 동의 완료됨" : "위험을 인지하고 서비스 이용에 동의합니다 (진입)"}
            </button>

             <p className="mt-4 text-sm text-center text-gray-500">
                이동으로 인해 상태가 초기화될 수 있습니다. 반드시 위의 체크리스트를 확인해 주세요.
            </p>
        </form>
    );
};


/**
 * Loss Scorecard Widget 컴포넌트 (실제 서비스 이용 단계에서만 활성화)
 */
const LossScorecardWidget = () => {
    // 이 위젯은 동의가 완료된 사용자에게만 노출되는 핵심 Funnel 장치입니다.
    return (
        <div className="bg-gray-50 p-8 rounded-xl shadow-lg border border-red-100">
            <h3 className="text-2xl font-bold mb-4 text-[#CC3333]">🔥 손실 위험 카운터: 예상되는 비용</h3>
            {/* Loss Counter Widget의 실제 구현이 들어갑니다. */}
            <div className="flex justify-between items-center mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-xl font-medium text-gray-700">총 예상 손실액 (Loss Rate)</p>
                <span className="text-5xl font-extrabold text-[#CC3333]">
                    $55/hour <span className='text-2xl'>×</span> {`[계산된 시간]`}{'h'} 
                </span>
            </div>

             {/* Loss Breakdown Chart (여기에 차트 컴포넌트가 들어갑니다) */}
            <div className="mt-8">
                 <p className="text-lg font-semibold mb-3">손실 발생 원인 분석 (Loss Breakdown)</p>
                 {/* Placeholder for D3/Chart.js Component */}
                <div className='h-48 bg-gray-200 flex items-center justify-center text-gray-500'>
                    [여기에 손실 비율 도넛 차트가 로드됩니다.]
                </div>
            </div>
        </div>
    );
};


export default function HomePage() {
  return (
    // 전역 Context로 감싸서 모든 하위 컴포넌트에 동의 상태를 주입합니다.
    <DisclaimerGateProvider>
      <AntiLossLandingPageContent />
    </DisclaimerGateProvider>
  );
}