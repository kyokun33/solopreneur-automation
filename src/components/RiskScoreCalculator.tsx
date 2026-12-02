// RiskScoreCalculator.tsx
import React, { useState, useCallback } from 'react';

// 1. Mock Input Data Interface 정의 (타입 안정성 확보)
interface UserInputData {
    knowledgeLevelYears: number; // 사용자의 지식 수준 (경험 연차)
    annualRevenueEstimate: number; // 예상 매출 규모
    regulatoryComplianceScore: number; // 규제 준수 점수 (0-100)
}

// 2. 리스크 점수 계산 로직 (핵심 비즈니스 로직, 외부 노출 방지)
/**
 * 사용자가 입력한 가상의 데이터를 기반으로 '법적 위험 지표(Liability Index)'를 산출합니다.
 * 이 함수는 순수한 계산 로직만 담당해야 합니다. [근거: CEO 지시]
 * @param data - 사용자 경험 데이터 셋
 * @returns {number} 리스크 점수 (0~100). 높을수록 위험함.
 */
const calculateRiskScore = (data: UserInputData): number => {
    // 가중치 부여 예시: 지식 부족과 규제 미준수가 가장 큰 위험 요인임.
    const knowledgePenalty = 100 - Math.min(Math.max(0, data.knowledgeLevelYears * 5), 50); // 최대 50점 페널티
    const compliancePenalty = (100 - data.regulatoryComplianceScore) / 2; // 규제 준수 점수가 낮을수록 위험 증가

    // 복합적인 가중치 계산: 매출 규모가 클수록, 지식과 규제의 미흡함이 치명적임.
    let score = knowledgePenalty + compliancePenalty * (data.annualRevenueEstimate / 10000);
    
    // 점수 범위 조정 및 Clipping (0~100 사이를 유지)
    return Math.min(100, Math.max(0, Math.round(score)));
};

// 3. 컴포넌트 정의 시작
const RiskScoreCalculator: React.FC = () => {
    // 초기 가상 데이터 (테스트용 값 설정)
    const [inputData, setInputData] = useState<UserInputData>({
        knowledgeLevelYears: 2, // 예시 값
        annualRevenueEstimate: 50000, // 예시 값 (5천만원 매출 가정)
        regulatoryComplianceScore: 60, // 낮은 점수로 시작하여 위험감을 유도
    });

    // 상태 변화에 따른 리스크 점수 계산 및 업데이트 핸들러
    const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        let updatedData: UserInputData;

        try {
            if (name === 'knowledgeLevelYears') {
                updatedData = { ...inputData, knowledgeLevelYears: parseInt(value) || 0 };
            } else if (name === 'annualRevenueEstimate') {
                updatedData = { ...inputData, annualRevenueEstimate: parseFloat(value) || 0 };
            } else { // regulatoryComplianceScore
                updatedData = { ...inputData, regulatoryComplianceScore: parseFloat(value) || 0 };
            }
        } catch (error) {
            console.error("Input parsing error:", error);
            return;
        }

        setInputData(updatedData);
    }, [inputData]);

    // 리스크 점수 계산 함수 호출
    const currentRiskScore = calculateRiskScore(inputData);


    // 4. JSX 반환 (나중에 Designer 컴포넌트가 이 자리에 들어갈 예정)
    return (
        <div className="p-8 max-w-xl mx-auto bg-gray-50 shadow-2xl rounded-lg border border-red-300/50">
            <h2 className="text-3xl font-bold mb-6 text-center text-red-700">🚨 리스크 점수 산출 대시보드 (Prototype)</h2>
            
            {/* ⭐️ 중요: 이 영역이 Designer의 RiskGauge 컴포넌트가 대체할 곳입니다. */}
            <div className="text-center mb-8 p-6 bg-red-50 rounded-xl border-2 border-dashed border-red-400/70">
                <p className="text-sm text-gray-600 mb-1">현재 법적 위험 지표 (Liability Index)</p>
                <div className="text-8xl font-extrabold transition duration-500 ease-out" 
                     style={{ color: currentRiskScore > 70 ? '#CC3333' : '#FFD700' }}>
                    {currentRiskScore}
                </div>
                <p className="text-xl font-semibold mt-2 text-red-700">점 (Point)</p>
            </div>

            {/* ⭐️ 중요: 점수 변화 감지에 따른 Disclaimer Gate 트리거 로직이 이 부모 컴포넌트에 추가되어야 합니다. */}
            <div className="bg-white p-6 rounded-lg shadow-inner border">
                <h3 className="text-xl font-semibold mb-4 text-gray-700">🔍 데이터 입력 (가상 시나리오)</h3>
                <div className="space-y-4">
                    {/* 지식 수준 */}
                    <div>
                        <label htmlFor="knowledgeLevelYears" className="block text-sm font-medium text-gray-700">지식 수준 (경험 연차, 년)</label>
                        <input 
                            type="number" 
                            id="knowledgeLevelYears" 
                            name="knowledgeLevelYears"
                            value={inputData.knowledgeLevelYears} 
                            onChange={handleInputChange}
                            className="mt-1 block w-full p-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                        />
                    </div>
                    {/* 매출 규모 */}
                    <div>
                        <label htmlFor="annualRevenueEstimate" className="block text-sm font-medium text-gray-700">예상 연간 매출 (원)</label>
                        <input 
                            type="number" 
                            id="annualRevenueEstimate" 
                            name="annualRevenueEstimate"
                            value={inputData.annualRevenueEstimate} 
                            onChange={handleInputChange}
                            className="mt-1 block w-full p-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                        />
                    </div>
                    {/* 규제 준수 점수 */}
                    <div>
                        <label htmlFor="regulatoryComplianceScore" className="block text-sm font-medium text-gray-700">규제 준수 점수 (0~100)</label>
                        <input 
                            type="number" 
                            id="regulatoryComplianceScore" 
                            name="regulatoryComplianceScore"
                            value={inputData.regulatoryComplianceScore} 
                            onChange={handleInputChange}
                            className="mt-1 block w-full p-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                        />
                    </div>
                </div>

                 {/* 테스트용 CTA (가장 중요한 액션) */}
                <button 
                    className="w-full mt-8 py-3 bg-[#CC3333] text-white font-bold rounded-lg shadow-md hover:bg-[#A02C2C] transition duration-150"
                    onClick={() => alert('🚨 법적 위험 레벨 확인을 위해 유료 진단 플로우로 이동합니다.')}
                >
                    ✅ 리스크 완화 솔루션 가이드 받기 (다음 단계)
                </button>

            </div>
        </div>
    );
};

export default RiskScoreCalculator;