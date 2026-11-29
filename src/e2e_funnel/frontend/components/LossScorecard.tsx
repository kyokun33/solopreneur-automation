import React, { useState } from 'react';

// Mocking the Loss Calculation API call structure
const calculateLoss = async (hours: number) => {
    console.log(`[API Call] Calculating loss for ${hours} hours...`);
    await new Promise(resolve => setTimeout(resolve, 800)); // Simulate network delay
    return { total_loss: 525.0, breakdown: { "Time Risk": 364.9, "Compliance Gap": 160.1 } };
};

const LossScorecard: React.FC<{ onLossCalculated: (data: any) => void }> = ({ onLossCalculated }) => {
    const [inputHours, setInputHours] = useState<number>(1); // Default value for simulation
    const [lossData, setLossData] = useState(null);

    // Loss Counter 시뮬레이션 (Self-RAG 근거)
    const formatNumber = (num: number): string => num.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

    const handleCalculateLoss = async () => {
        if (inputHours <= 0) return;

        // API 호출 시뮬레이션
        const data = await calculateLoss(inputHours);
        setLossData(data);
        onLossCalculated(data); // 상위 컴포넌트에 데이터 전달
    };

    return (
        <div className="p-8 bg-[#1D1D1F] text-white shadow-2xl rounded-lg max-w-3xl">
            <h2 className="text-3xl font-bold mb-6 text-[#CC3333]">🚨 예상 손실 리스크 분석 (Loss Scorecard)</h2>
            
            {/* Input Area */}
            <div className="mb-8 flex items-center space-x-4">
                <label htmlFor="hours" className="text-gray-300">사용 시간(시간):</label>
                <input 
                    id="hours" 
                    type="number" 
                    value={inputHours} 
                    onChange={(e) => setInputHours(parseFloat(e.target.value))} 
                    className="p-3 border border-gray-600 rounded-md bg-[#2c2c2f] text-white w-32 focus:ring-red-500"
                />
                <button 
                    onClick={handleCalculateLoss} 
                    className="bg-[#CC3333] hover:bg-[#e64d4d] text-lg font-bold px-8 py-3 rounded-full transition duration-200 shadow-lg"
                >
                    손실 계산 실행
                </button>
            </div>

            {/* Result Display (Loss Counter Simulation) */}
            {lossData && (
                <div className="bg-[#2c2c2f] p-6 rounded-md text-center">
                    <p className="text-xl text-gray-300 mb-2">최종 예상 손실액</p>
                    <h3 className="text-6xl font-extrabold text-[#CC3333]" data-testid="loss-counter">
                        ${formatNumber(lossData.total_loss)} 
                    </h3>
                </div>
            )}

            {/* Breakdown */}
            {lossData && (
                <div className="mt-8 pt-6 border-t border-gray-700">
                    <h3 className="text-xl font-semibold mb-4 text-white">손실 Breakdown</h3>
                    <ul className="space-y-2">
                        <li>시간 리스크 (Time Risk): <span className="float-right">${formatNumber(lossData.breakdown['Time Risk'])}</span></li>
                        <li>규정 미준수 격차 (Compliance Gap): <span className="float-right text-yellow-400">${formatNumber(lossData.breakdown['Compliance Gap'])}</span></li>
                    </ul>
                </div>
            )}
        </div>
    );
};

export default LossScorecard;