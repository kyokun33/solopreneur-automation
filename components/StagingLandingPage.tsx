import React, { useEffect } from 'react';

// 🚨 API Gateway 엔드포인트 (실제 백엔드 로직과 연결될 가상 경로)
const TRACKING_API_ENDPOINT = '/api/track-funnel-event';

interface EventData {
  eventType: string; // 예: scroll, cta_click, load
  data: Record<string, any>;
}

// -----------------------------------------------
// 유틸리티 함수: 이벤트 전송 로직 (백엔드 시뮬레이션)
// -----------------------------------------------
const trackEvent = async (eventData: EventData): Promise<boolean> => {
    console.log(`[Tracking] Attempting to send event: ${eventData.eventType}`);
    try {
        // 실제 환경에서는 fetch(TRACKING_API_ENDPOINT, ...)를 사용합니다.
        // 여기서는 테스트 환경이므로 콘솔 로그로 전송을 시뮬레이션하고 성공으로 간주합니다.
        console.log('--- Event Payload Sent ---');
        console.log(JSON.stringify(eventData, null, 2));
        console.log('--------------------------');

        // 실제 API 호출 로직:
        /*
        const response = await fetch(TRACKING_API_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(eventData),
        });
        return response.ok;
        */
        return true; // 시뮬레이션 성공
    } catch (error) {
        console.error("Failed to track event:", error);
        return false;
    }
};


// -----------------------------------------------
// 랜딩 페이지의 각 섹션 컴포넌트
// -----------------------------------------------

const SectionTitle: React.FC<{ id: string, title: string, children: React.ReactNode }> = ({ id, title, children }) => {
    useEffect(() => {
        // Intersection Observer를 사용해 스크롤 진입 지점 감지 (핵심 이벤트)
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting && entry.intersectionRatio >= 0.8) {
                        trackEvent({ eventType: 'scroll_enter', data: { sectionId: id, ratio: entry.intersectionRatio } });
                    }
                });
            },
            { threshold: 0.8 } // 섹션의 80%가 보일 때 트리거
        );

        const element = document.getElementById(id);
        if (element) {
            observer.observe(element);
        }

        return () => {
            if (element) observer.unobserve(element);
        };
    }, [id]);

    return (
        <section id={id} className="py-24 border-b">
            <div className="max-w-5xl mx-auto px-6 py-10">
                <h2 className="text-3xl font-bold mb-8">{title}</h2>
                {children}
            </div>
        </section>
    );
};

const PricingSection: React.FC = () => {
    // 💰 핵심 CTA 클릭 이벤트 핸들러 (Conversion Funnel의 가장 중요한 지점)
    const handleBuyClick = async (tier: string) => {
        await trackEvent({ eventType: 'cta_click', data: { target: tier, sourceSectionId: 'pricing' } });
        alert(`[SUCCESS] ${tier} 구매 프로세스 시작! (실제 환경에서는 결제 페이지로 리디렉션됩니다.)`);
    };

    return (
        <SectionTitle id="pricing" title="🚨 당신의 비즈니스가 마주할 3가지 위험 단계">
            <div className="flex justify-around items-center mt-10 text-center">
                {/* Tier 1 */}
                <div className="p-6 border rounded-xl shadow hover:shadow-lg transition duration-300 cursor-pointer" onClick={() => handleBuyClick('Tier_1')}>
                    <h3 className="text-2xl font-bold text-[#CC3333]">Basic 진단 (미확인 리스크)</h3>
                    <p className="text-4xl mt-2">₩97</p>
                    <button 
                        className="mt-6 w-full py-3 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition"
                        onClick={() => handleBuyClick('Tier_1')}
                    >
                        지금 진단받기 (클릭 이벤트 전송)
                    </button>
                </div>
                {/* Tier 2 - 핵심 목표 */}
                <div className="p-8 border-4 border-[#CC3333] rounded-xl shadow-2xl transform scale-[1.05] cursor-pointer">
                    <h3 className="text-3xl font-bold text-[#CC3333]">🔥 맞춤 진단 리포트 (핵심)</h3>
                    <p className="text-6xl mt-2">₩197</p>
                    <button 
                        className="mt-8 w-full py-4 bg-red-600 text-white text-lg rounded-lg hover:bg-red-700 transition"
                        onClick={() => handleBuyClick('Tier_2')}
                    >
                        가장 강력한 리스크 점검 (클릭 이벤트 전송)
                    </button>
                </div>
                 {/* Tier 3 */}
                <div className="p-6 border rounded-xl shadow hover:shadow-lg transition duration-300 cursor-pointer" onClick={() => handleBuyClick('Tier_3')}>
                    <h3 className="text-2xl font-bold text-[#CC3333]">전담 컨설팅 (가장 확실한 해결)</h3>
                    <p className="text-4xl mt-2">₩497</p>
                     <button 
                        className="mt-6 w-full py-3 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition"
                        onClick={() => handleBuyClick('Tier_3')}
                    >
                        전문가와 상담하기 (클릭 이벤트 전송)
                    </button>
                </div>
            </div>
        </SectionTitle>
    );
}

// -----------------------------------------------
// 메인 컴포넌트
// -----------------------------------------------
const StagingLandingPage: React.FC = () => {
    useEffect(() => {
        // 초기 페이지 로드 이벤트 추적
        trackEvent({ eventType: 'page_load', data: { source: 'direct_link' } });

        // 스크롤 이벤트를 통한 전역 감지 (보조적인 수단)
        window.addEventListener('scroll', () => {
            // 너무 빈번한 로그를 방지하기 위해 디바운싱 로직이 필요하지만, 테스트 환경에서는 간단히 처리합니다.
            // 실제 구현 시에는 Debounce 라이브러리 사용 권장.
            if (window.scrollY > 100) {
                trackEvent({ eventType: 'global_scroll', data: { yPosition: window.scrollY } });
            }
        });

        return () => {
            window.removeEventListener('scroll', () => {});
        };
    }, []);

    return (
        <div className="min-h-screen bg-gray-50 font-sans">
            {/* 🚀 Section 1: Hero - Loss Hook */}
            <section className="pt-32 pb-24 text-center bg-[#CC3333] text-white shadow-inner">
                <div className="max-w-4xl mx-auto px-6">
                    <h1 className="text-5xl md:text-6xl font-extrabold mb-4 tracking-tight animate-pulse">
                        🚨 경고: 당신의 비즈니스에 '이것'이 빠져 있다면?
                    </h1>
                    <p className="text-2xl mt-6 opacity-90">
                        법정에서 무력화될 수 있는 치명적인 누락 리스크 7가지. 지금 바로 진단하세요.
                    </p>
                     {/* Hero CTA - 초기 로드 이벤트 발생 */}
                </div>
            </section>

             {/* Section 2: Pain Amplification (스크롤 추적 테스트 구간) */}
            <SectionTitle id="pain_point" title="당신의 성공이 법적 리스크 앞에서 무너질 수 있습니다.">
                <div className="space-y-8 max-w-3xl mx-auto text-gray-700">
                    {/* ❌ ① '사각지대'로 남아있는 법적 책임 */}
                    <div className="p-6 bg-red-50 border-l-4 border-[#CC3333] rounded-lg shadow">
                        <h3 className="text-xl font-bold text-[#CC3333]">❌ ① '사각지대'로 남아있는 법적 책임</h3>
                        <p>계약서에 명시되지 않은, 하지만 추후 분쟁 발생 시 당신에게 돌아올 수 있는 미확인된 법적 책임 항목들입니다. (예: 데이터 비식별화의 사소한 누락)</p>
                    </div>
                     {/* ❌ ② '비가역적 손실'을 초래하는 시스템 오류 */}
                    <div className="p-6 bg-yellow-50 border-l-4 border-[#FFC107] rounded-lg shadow">
                        <h3 className="text-xl font-bold text-[#FFC107]">❌ ② '비가역적 손실'을 초래하는 시스템 오류</h3>
                        <p>현재는 작동하지만, 미래 규제 변경에 의해 언제든 기능을 상실할 수 있는 핵심 프로세스입니다. (지금 당장 비용은 없지만, 나중에 가장 비싼 대가를 치르는 지점입니다.)</p>
                    </div>
                     {/* ❌ ③ '비효율적 구조'로 인한 시간 자본 손실 */}
                    <div className="p-6 bg-blue-50 border-l-4 border-[#007bff] rounded-lg shadow">
                        <h3 className="text-xl font-bold text-[#007bff]">❌ ③ '비효율적 구조'로 인한 시간 자본 손실</h3>
                        <p>돈이 새는 것보다 무서운 것은 시간 그 자체입니다. 이 리스크를 수치화하여 보여드립니다.</p>
                    </div>
                </div>
            </SectionTitle>

            {/* Section 3: Pricing (CTA 클릭 테스트 구간) */}
            <PricingSection />

            {/* Footer / Disclaimer Gate - 마지막 경고 지점 */}
             <SectionTitle id="disclaimer_gate" title="⚠️ 최종 점검: 모든 정보는 전문가의 판단을 대체할 수 없습니다.">
                <div className="text-center p-12 bg-gray-800 text-white rounded-lg shadow-inner max-w-md mx-auto">
                    <p className="text-sm mb-4 opacity-70">[Disclaimer Gate] 본 콘텐츠는 참고 자료이며, 실제 법률 자문이 아닙니다. 반드시 전문가의 진단을 거쳐야 합니다.</p>
                     {/* 최종 CTA */}
                     <button 
                        className="px-12 py-3 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition"
                    >
                        법적 리스크 무료 진단받기 (최종 클릭 이벤트)
                    </button>
                </div>
            </SectionTitle>

        </div>
    );
};

export default StagingLandingPage;