import React from 'react';
import { ConversionState } from '../types';

interface PricingFunnelProps {
    state: ConversionState; // 이 상태가 유효한지 체크하는 것이 핵심입니다.
}

const PricingFunnel: React.FC<PricingFunnelProps> = ({ state }) => {
    // 🚨 Critical Guard Logic 구현: 동의 게이트를 통과했는지 확인합니다. [근거: 지난 의사결정 로그]
    if (!state || !state.consentGiven) {
        return (
            <div className="p-12 bg-red-50 border border-red-300 rounded-lg max-w-xl mx-auto text-center">
                <h2 className="text-2xl font-bold text-red-700 mb-4">🛑 접근 불가</h2>
                <p className="text-gray-600">구매 페이지에 접근하려면 먼저 [Disclaimer Gateway]에서 법적 고지 및 동의 절차를 완료해야 합니다.</p>
            </div>
        );
    }

    // 🚨 Critical Guard Logic 구현: 진단 결과가 있어야 합니다.
    if (!state.diagnosis) {
        return (
            <div className="p-12 bg-yellow-50 border border-yellow-300 rounded-lg max-w-xl mx-auto text-center">
                <h2 className="text-2xl font-bold text-yellow-700 mb-4">⚠️ 진단 정보 부족</h2>
                <p className="text-gray-600">정확한 가격 및 상품 추천을 위해 먼저 [Loss Scorecard]에서 리스크 진단을 완료해주세요.</p>
            </div>
        );
    }

    const diagnosis = state.diagnosis;
    let recommendationText = "";
    if (diagnosis.isCritical) {
        recommendationText = `🚨 현재 손실 점수(${Math.round(diagnosis.lossScore)}점)는 심각한 임계점을 초과했습니다! 가장 강력한 솔루션이 필요합니다.`; // 빨간 필터 텍스트 활용
    } else if (diagnosis.lossScore > 500) {
        recommendationText = `⚠️ 손실 점수(${Math.round(diagnosis.lossScore)}점)가 높습니다. 중급 솔루션을 검토하는 것을 추천합니다.`;
    } else {
         recommendationText = `✅ 현재 손실 리스크는 관리가 필요한 수준입니다. 기본 플랜으로 시작해보세요.`;
    }

    // 가격 데이터 (지난 의사결정 로그 활용)
    const priceTiers = [
        { name: 'Basic', price: '$97', features: ['핵심 기능 접근', '기본 리포트'] },
        { name: 'Pro', price: '$197', features: ['Advanced API 연동', '실시간 경고 필터링', 'Loss Breakdown'] },
        { name: 'Enterprise', price: '$497', features: ['전담 컨설팅', '맞춤형 Loss 모델 설계', 'E2E 법적 자문 포함'] }
    ];

    return (
        <div className="p-8 bg-white shadow-xl rounded-lg max-w-5xl mx-auto">
            <h2 className="text-4xl font-bold text-gray-900 mb-3">🚀 솔루션 선택 및 구매</h2>
            <p className={`mb-10 p-4 border-l-4 ${diagnosis.isCritical ? 'border-red-600 bg-red-50' : 'border-green-600 bg-green-50'} text-xl font-semibold`}>
                {recommendationText}
            </p>

            <div className="grid md:grid-cols-3 gap-8">
                {priceTiers.map((tier) => (
                    <div key={tier.name} className={`border rounded-xl p-6 shadow-md transition duration-300 ${diagnosis.isCritical ? 'bg-red-50 border-red-200 hover:shadow-lg' : 'hover:shadow-xl'}`}>
                        <h3 className="text-2xl font-bold mb-2">{tier.name}</h3>
                        <p className="text-4xl font-extrabold text-red-600 mb-6">{tier.price}</p>
                        <ul className="space-y-3 text-gray-700">
                            {tier.features.map((feature, i) => (
                                <li key={i} className="flex items-center gap-2">
                                    <span className="text-green-500">✓</span> {feature}
                                </li>
                            ))}
                        </ul>
                        <button 
                            className="mt-8 w-full py-3 text-lg font-bold rounded-xl bg-red-600 hover:bg-red-700 transition duration-200"
                            onClick={() => alert(`[Mock API Call] ${tier.name} 플랜을 선택하고 결제 흐름을 시작합니다.`)}
                        >
                            {tier.name} 플랜으로 즉시 가입하기
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PricingFunnel;