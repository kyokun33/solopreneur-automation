import React, { useState } from 'react';

interface DisclaimerGateProps {
    onPassed: () => void; // Passed 콜백 함수 (성공 시 호출)
}

const DisclaimerGate: React.FC<DisclaimerGateProps> = ({ onPassed }) => {
    const [isConsented, setIsConsented] = useState<boolean>(false);
    const [hasValidated, setHasValidated] = useState<boolean|(null|undefined)> (null); // null: 초기, true: 통과, false: 실패

    const handleConsentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setIsConsented(e.target.checked);
        // 체크박스 상태만 변경하고, 검증은 버튼 클릭 시에만 하도록 분리합니다.
    };

    const handleValidateGate = async () => {
        if (isConsented === false) {
            alert("⚠️ 반드시 동의해야 합니다.");
            return;
        }

        // Mock API 호출 시뮬레이션: 실제로는 백엔드 /api/v1/check-disclaimer 를 호출함
        console.log(`[API Call] Checking disclaimer status for consent=${isConsented}...`);
        await new Promise(resolve => setTimeout(resolve, 500));

        if (isConsented) {
            setHasValidated(true); // 성공 상태 설정
            onPassed(); // 게이트 통과 시 상위 컴포넌트 콜백 호출
        } else {
            setHasValidated(false); // 실패 상태 설정
        }
    };

    return (
        <div className="p-10 bg-[#2c2c2f] text-white rounded-lg max-w-3xl shadow-inner">
            <h2 className="text-3xl font-bold mb-6 border-b pb-3 border-[#CC3333]">🔒 필수 법적 고지 동의 (Disclaimer Gate)</h2>
            <p className="mb-8 text-gray-300">본 서비스를 이용하기 위해서는 귀하가 제시된 모든 리스크와 조건을 인지하고 이에 동의해야 합니다. 이는 구매 플로우 진행을 위한 **필수 게이트**입니다.</p>

            {/* Core Component: Checkbox */}
            <div className="flex items-start space-x-4 mb-8">
                <input 
                    type="checkbox" 
                    id="disclaimer-check"
                    checked={isConsented}
                    onChange={handleConsentChange}
                    className="w-6 h-6 text-[#0066CC] bg-gray-700 border-gray-500 cursor-pointer"
                />
                <label htmlFor="disclaimer-check" className="text-lg text-gray-200">
                    저는 고고플랙스의 서비스 약관, 리스크 분석 보고서 및 법적 고지 내용을 충분히 이해하고 동의합니다. (필수)
                </label>
            </div>

            {/* Action Button */}
            <button 
                onClick={handleValidateGate} 
                disabled={!isConsented || hasValidated === true}
                className={`w-full py-3 text-xl font-bold rounded-lg transition duration-200 ${
                    hasValidated === true 
                        ? 'bg-green-600 cursor-default' 
                        : isConsented 
                            ? 'bg-[#0066CC] hover:bg-[#008cff]' 
                            : 'bg-gray-500 cursor-not-allowed'
                }`}
            >
                {hasValidated === true ? "✅ 게이트 통과 완료" : "다음 단계로 진입하기"}
            </button>

             {/* Status Message */}
             <p className={`mt-4 text-center ${hasValidated === false ? 'text-[#CC3333]' : (hasValidated === true ? 'text-green-400' : 'text-gray-500')}`}>
                {hasValidated === false && "❌ 동의가 완료되지 않아 진행할 수 없습니다. 법적 리스크를 반드시 확인해주세요."}
                {hasValidated === true && "✅ 게이트 통과! 구매 플로우로 진입합니다."}
                {hasValidated === null && "게이트 검증을 시작하세요."}
            </p>
        </div>
    );
};

export default DisclaimerGate;