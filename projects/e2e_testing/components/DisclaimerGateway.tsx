import React, { useState } from 'react';
import { ConversionState } from '../types';
import { cta_funnel_canonical_copy_database_v1_0_md } from '../assets/cta_funnel_canonical_copy_database_v1.0.md'; // 가상의 임포트

interface DisclaimerGatewayProps {
    initialState: ConversionState;
    onConsentChange: (isConsented: boolean) => void;
}

const DisclaimerGateway: React.FC<DisclaimerGatewayProps> = ({ initialState, onConsentChange }) => {
    // 상태 초기값은 Loss Scorecard 결과가 들어온 후 결정되어야 합니다.
    const [isChecked, setIsChecked] = useState(initialState.consentGiven);
    const [isViewing, setIsViewing] = useState(false);

    // 법적 고지 동의 처리 핸들러
    const handleAgreeClick = () => {
        if (isChecked) {
            onConsentChange(true); // 성공적으로 게이트를 통과했음을 부모에게 알림
            alert('✅ [System] 법적 동의가 완료되었습니다. 다음 단계로 진행합니다.');
        } else {
            // 강제적으로 뷰어 모드로 전환하여 읽도록 유도합니다.
            setIsViewing(true); 
        }
    };

    return (
        <div className="p-8 bg-yellow-50 shadow-lg rounded-lg max-w-3xl mx-auto border-l-4 border-red-600">
            <h2 className="text-3xl font-bold mb-4 text-gray-900">⚠️ 필수 법적 고지 및 동의 (Disclaimer Gateway)</h2>
            <p className="mb-6 text-lg text-red-700 font-semibold">[필독] 다음 구매 단계로 진행하기 위해 반드시 내용을 숙지하고 동의해야 합니다.</p>

            {/* Disclaimer Viewer Area */}
            {!isViewing ? (
                <>
                    <label className="flex items-start cursor-pointer mb-6">
                        <input 
                            type="checkbox" 
                            checked={isChecked} 
                            onChange={(e) => setIsChecked(e.target.checked)} 
                            className="form-checkbox h-5 w-5 text-red-600 mt-1"
                        />
                        <div className="ml-3 text-gray-700">
                            <p className="font-bold">✅ 위 모든 내용을 읽고, 고고플랙스의 서비스 이용약관 및 리스크 경고 문구를 동의합니다.</p>
                        </div>
                    </label>

                    <button 
                        onClick={handleAgreeClick}
                        disabled={!isChecked}
                        className={`w-full py-3 text-xl font-bold rounded-lg transition duration-200 ${(!isChecked) ? 'bg-gray-400 cursor-not-allowed' : 'bg-red-600 hover:bg-red-700'} text-white`}
                    >
                        [필수] 이용약관에 동의하고 다음 단계로 진행하기
                    </button>
                </>
            ) : (
                 /* 실제로는 법률 자문사가 만든 텍스트가 여기에 표시되어야 합니다. */
                <div className="bg-white p-6 rounded border shadow-inner max-h-96 overflow-y-auto">
                    <h3 className='text-xl font-bold mb-2'>📜 이용 약관 전문 (요약)</h3>
                    {/* Writer가 만든 DB의 내용 일부를 강제로 보여주어 '읽는 행위'를 유도합니다. */}
                    <p className="mb-4 text-sm italic">Disclaimer: 고고플랙스는 예측된 손실에 대한 보증을 제공하지 않으며, 모든 진단 결과는 참고 자료로만 사용해야 합니다. 투자 결정의 책임은 전적으로 사용자에게 있습니다.</p>
                    <div className='text-xs bg-red-50 p-3 rounded'>**[경고] 이 서비스를 이용하는 것은 잠재적 손실 리스크를 인지하고 진행함을 의미합니다.**</div>
                </div>
            )}

        </div>
    );
};

export default DisclaimerGateway;