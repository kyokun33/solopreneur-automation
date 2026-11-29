import React, { useState } from 'react';

// Mocking the Purchase API call structure
const processPurchase = async (tier: string) => {
    console.log(`[API Call] Processing purchase for ${tier}...`);
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate payment processing delay
    return { success: true, final_price: `$${tier === "Pro" ? 197 : (tier === "Enterprise" ? 497 : 97)}`, transaction_id: `TXN-MOCK` };
};

interface PurchaseModuleProps {}

const PurchaseModule: React.FC<PurchaseModuleProps> = () => {
    const [selectedTier, setSelectedTier] = useState("Pro");
    const [isPurchasing, setIsPurchasing] = useState<boolean>(false);
    const [purchaseResult, setPurchaseResult] = useState<{ success: boolean, message: string } | null>(null);

    const handlePurchase = async () => {
        if (isPurchasing) return;
        setIsPurchasing(true);
        setPurchaseResult(null);

        try {
            // API 호출 시뮬레이션
            const result = await processPurchase(selectedTier); 
            
            setPurchaseResult({ 
                success: true, 
                message: `✅ ${result.final_price} 플랜 구매가 완료되었습니다! 시스템 접근 권한이 활성화됩니다.`
            });
        } catch (error) {
            setPurchaseResult({ success: false, message: "결제에 실패했습니다. 결제 정보를 확인해주세요." });
        } finally {
            setIsPurchasing(false);
        }
    };

    const tiers = [
        { name: 'Basic', price: 97, description: '핵심 분석 기능만 이용.' },
        { name: 'Pro', price: 197, description: '전체 Funnel 접근 및 상세 보고서 제공.' },
        { name: 'Enterprise', price: 497, description: '최대 리스크 모니터링 및 전담 컨설팅.' },
    ];

    return (
        <div className="p-10 bg-[#2c2c2f] text-white rounded-lg max-w-3xl shadow-inner">
            <h2 className="text-3xl font-bold mb-4 border-b pb-3 border-yellow-500">🚀 다음 단계: 리스크 해소 및 솔루션 확보</h2>
            <p className="mb-8 text-gray-300">지금까지 계산된 손실을 막고, 법적/경제적 안정성을 확보하려면 전문가의 도움이 필수입니다. 최적의 플랜을 선택하세요.</p>

            {/* Tier Selection */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {tiers.map((tier) => (
                    <button 
                        key={tier.name}
                        onClick={() => setSelectedTier(tier.name)}
                        className={`p-6 rounded-xl border-2 transition duration-300 ${selectedTier === tier.name ? 'border-[#0066CC] bg-[#1e3a8a]' : 'border-gray-700 hover:bg-[#3a3a45]'} text-center`}
                    >
                        <h3 className="text-2xl font-bold mb-1">{tier.name} 플랜</h3>
                        <p className="text-4xl font-extrabold text-[#FFD700] mb-3">${tier.price}</p>
                        <p className="text-sm text-gray-300">{tier.description}</p>
                    </button>
                ))}
            </div>

            {/* Purchase Button */}
            <button 
                onClick={handlePurchase} 
                disabled={isPurchasing}
                className={`w-full py-4 text-xl font-bold rounded-lg transition duration-300 ${
                    isPurchasing ? 'bg-gray-500 cursor-wait' : 'bg-[#FFD700] hover:bg-yellow-400 shadow-lg'}
                `}
            >
                {isPurchasing ? "💳 결제 처리 중..." : `지금 ${selectedTier} 플랜으로 구매하기`}
            </button>

             {/* Result Message */}
             {purchaseResult && (
                 <div className={`mt-6 p-4 rounded-md text-center ${purchaseResult.success ? 'bg-green-900/50 border border-green-600' : 'bg-red-900/50 border border-red-600'} text-white`}>
                    {purchaseResult.message}
                 </div>
             )}
        </div>
    );
};

export default PurchaseModule;