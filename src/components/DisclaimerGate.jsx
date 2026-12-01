import React, { useState } from 'react';
// Context의 updateState 함수가 필요합니다. (AntiLossFunnelPage에서 정의된 FunnelContext 사용 가정)
const DisclaimerGate: React.FC<{ onAgreement: (agreed: boolean) => void }> = ({ onAgreement }) => {
    const [isAgreed, setIsAgreed] = useState(false);

    const handleAgree = () => {
        // 🚨 법적 고지 문구를 읽는 과정 자체가 UX가 되어야 합니다.
        alert("Disclaimer Gate: 모든 리스크와 책임을 이해하셨습니다. 이 동의는 되돌릴 수 없습니다.");
        setIsAgreed(true);
        onAgreement(true); // 상위 컴포넌트에 동의 완료 알림
    };

    return (
        <div className="max-w-2xl mx-auto p-8 bg-white shadow-lg border-t-4 border-[#CC3333]/70">
            <h3 className="text-2xl font-bold mb-4 text-[#CC3333]">🚨 법적 책임 고지 (Disclaimer Gate)</h3>
            <p className="mb-6 text-gray-700 leading-relaxed">
                본 서비스 이용은 사용자(귀하)의 명확한 이해와 동의를 전제로 합니다. 시스템 오류, 데이터 유실, 또는 예측 불가능한 시장 상황으로 인해 발생하는 모든 재정적/법적 손실에 대한 책임은 <strong>사용자 본인</strong>에게 있습니다. 저희는 최고 수준의 기술력을 제공하지만, '절대적인 보증'을 할 수 없습니다.
            </p>

            <div className="text-center">
                <button 
                    onClick={handleAgree}
                    disabled={isAgreed}
                    className={`px-12 py-3 text-lg font-bold rounded-full transition duration-300 ${
                        isAgreed ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#CC3333] text-white hover:bg-red-700 transform hover:-translate-y-0.5'
                    }`}
                >
                    {isAgreed ? '동의 완료됨 (Proceed)' : '모든 리스크에 동의하고 진행하기'}
                </button>
            </div>
        </div>
    );
};

export default DisclaimerGate;