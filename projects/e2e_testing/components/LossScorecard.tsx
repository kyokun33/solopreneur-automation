import React, { useState, useCallback } from 'react';
import { DiagnosticResult } from '../types';

// Mock API: 실제 데이터 연동을 위한 인터페이스
interface RiskInput {
    riskName: string;
    severity: number; // 1-10점 (Severity)
    exposureTimeHours: number; // 노출 시간 (시간)
}

const LossScorecard: React.FC<{ onDiagnosisComplete: (result: DiagnosticResult) => void }> = ({ onDiagnosisComplete }) => {
    // 초기 상태는 로딩 중 또는 데이터 미진단 상태로 유지합니다.
    const [inputs, setInputs] = useState<RiskInput[]>([]);

    // 핵심 로직: 손실 점수 계산 (비즈니스 로직)
    const calculateLossScore = useCallback((riskList: RiskInput[]): DiagnosticResult => {
        let totalScore = 0;
        const riskFactors: Record<string, number> = {};

        for (const input of riskList) {
            // Loss Score 계산 공식 예시: Severity * ExposureTime * 가중치
            const score = Math.round(input.severity * input.exposureTimeHours * 1.5);
            totalScore += score;
            riskFactors[input.riskName] = score;
        }

        // 임계점 (Threshold) 정의: 예시로 1,500점을 설정 [근거: Self-RAG - Loss Scorecard 위젯]
        const isCritical = totalScore >= 1500;

        return {
            lossScore: Math.max(0, totalScore), // 점수는 음수가 될 수 없으므로 최대 0으로 보정
            riskFactors: riskFactors,
            isCritical: isCritical,
        };
    }, []);

    // 사용자 입력 처리 및 진단 실행 핸들러
    const handleRiskInput = (riskName: string, severity: number, time: number) => {
        setInputs([...inputs, { riskName, severity, exposureTimeHours: time }]);
    };

    const handleRunDiagnosis = () => {
        if (inputs.length === 0) return;
        const result = calculateLossScore(inputs);
        // 진단 결과를 부모 컴포넌트로 전달하여 다음 단계로 진행하게 합니다.
        onDiagnosisComplete(result);
    };

    return (
        <div className="p-8 bg-white shadow-xl rounded-lg max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold mb-6 text-gray-900">🚨 잠재적 손실 리스크 진단 (Loss Scorecard)</h2>
            <p className="mb-8 text-lg text-gray-700">
                현재 귀하의 활동을 분석한 결과, 예상되는 손실 점수를 측정합니다. 
                정확도를 위해 가능한 많은 위험 요소를 입력해주세요.
            </p>

            {/* 1. 리스크 요소 추가 인터페이스 (Mock UI) */}
            <div className="space-y-6 mb-8 p-4 border rounded-md bg-gray-50">
                <h3 className="text-xl font-semibold text-red-700">🔍 위험 요소를 추가하세요</h3>
                {/* 실제 구현에서는 폼 컴포넌트로 대체됩니다. */}
                {[1, 2].map((i) => (
                    <div key={i} className="flex items-center gap-4 bg-white p-3 rounded border">
                        <select onChange={(e) => handleRiskInput(e.target.value, parseInt(e.target.value), 1)} defaultValue={"데이터 누수"} className="p-2 border rounded w-1/3">
                            <option value="데이터 누수">데이터 누수</option>
                            <option value="규제 위반">규제 위반 (AI 규제 등)</option>
                        </select>
                        <input type="number" placeholder="심각도(1-10)" defaultValue={8} className="p-2 border rounded w-1/4"/>
                        <input type="number" placeholder="노출 시간(h)" defaultValue={16} className="p-2 border rounded w-1/3"/>
                    </div>
                ))}
            </div>

            {/* 2. 진단 실행 버튼 */}
            <button 
                onClick={handleRunDiagnosis} 
                className={`w-full py-3 text-lg font-bold rounded-xl transition duration-300 ${inputs.length > 0 ? 'bg-red-600 hover:bg-red-700' : 'bg-gray-400 cursor-not-allowed'}`}
                disabled={inputs.length === 0}
            >
                손실 리스크 진단 실행 및 점수 확인하기
            </button>
        </div>
    );
};

export default LossScorecard;