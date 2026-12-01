import React, { useState } from 'react';

const SystemErrorSimulator: React.FC = () => {
    const [isSimulatedError, setIsSimulatedError] = useState(false);

    const handleSimulateFailure = () => {
        // 🚨 시스템 오류를 강제로 발생시키는 트리거 역할
        setIsSimulatedError(true);
        setTimeout(() => {
            setIsSimulatedError(false);
        }, 5000); // 5초 후 복구 가정
    };

    return (
        <div className='mt-8 flex justify-center space-x-4'>
             <button 
                onClick={handleSimulateFailure}
                className="px-6 py-3 bg-gray-200 text-gray-700 border border-red-500 hover:bg-red-100 transition duration-300"
            >
                ⚙️ 시스템 에러 강제 발생 (테스트)
            </button>

            {isSimulatedError && (
                <div className="w-full p-6 bg-[#CC3333] text-white rounded-lg shadow-2xl animate-pulse border-4 border-red-700 transform scale-[1.02]">
                    <h3 className='text-3xl font-bold mb-2'>[CRITICAL FAILURE 500]: 트랜잭션 실패!</h3>
                    <p className='mb-4 text-lg'>🚨 API 연결이 불안정합니다. 데이터 무결성 손실 위험 감지.</p>
                    {/* 공포감 증폭 인터랙션 로직의 핵심: 법적 책임 언급 */}
                    <div className='border-t border-red-500 pt-3 mt-2'>
                        <span className='text-xl block font-semibold'>경고! 시스템 오류는 곧 당신의 '법적 리스크'와 연결됩니다.</span>
                        <p className='mt-1 text-2xl'>현재까지 확인된 예상 손실: ${((Math.random() * 50) + 1).toFixed(2)} / 시간</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SystemErrorSimulator;