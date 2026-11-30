import React, { useState } from 'react';
// Assume this API call is handled by an actual fetch wrapper in a real app
const API_ENDPOINT = "/api/v1/calculate-loss"; 

interface LossReportOutput {
    is_critical: boolean;
    total_estimated_loss: number;
    risk_breakdown: Record<string, number>;
    disclaimer_required: boolean;
}

// --- UI Component for Validation Feedback ---
const InputField = ({ label, name, value, onChange, error }: { 
    label: string, name: string, value: any, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, error?: string 
}) => (
    <div>
        <label className="block text-sm font-medium text-gray-700">{label}</label>
        <input
            type={name === 'data_compliance_check' ? 'checkbox' : name === 'client_hours' ? 'number' : 'text'}
            name={name}
            value={value}
            onChange={(e) => onChange(e)}
            className={`mt-1 block w-full p-2 border ${error ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-indigo-500'} rounded-md`}
            disabled={!value} // 비활성화 예시 (추후 기능 확장 시)
        />
        {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
);

// --- Main Component ---
const LossScorecard: React.FC = () => {
    const [formData, setFormData] = useState({
        client_hours: 0,
        risk_area_A_score: 50,
        data_compliance_check: false,
    });
    const [report, setReport] = useState<LossReportOutput | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [validationErrors, setValidationErrors] = useState<{ [key: string]: string }>({});

    // 1. Client-Side Validation Logic (핵심)
    const validateForm = (): boolean => {
        const errors: { [key: string]: string } = {};
        let isValid = true;

        if (formData.client_hours === null || isNaN(parseFloat(formData.client_hours)) || parseFloat(formData.client_hours) < 0) {
            errors['client_hours'] = '총 노출 시간을 정확히 입력해야 합니다.';
            isValid = false;
        }
        if (isNaN(parseFloat(formData.risk_area_A_score)) || parseFloat(formData.risk_area_A_score) < 0 || parseFloat(formData.risk_area_A_score) > 100) {
            errors['risk_area_A_score'] = '리스크 점수는 0에서 100 사이여야 합니다.';
            isValid = false;
        }

        if (typeof formData.data_compliance_check !== 'boolean') {
             // 체크박스 상태가 boolean으로 제대로 넘어오는지 확인
             errors['data_compliance_check'] = '법적 동의 여부를 반드시 선택해야 합니다.';
             isValid = false;
        }

        setValidationErrors(errors);
        return isValid;
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type } = e.target;
        let newValue: any;

        if (type === 'checkbox') {
            newValue = e.target.checked;
        } else if (!isNaN(parseFloat(value)) && isFinite(value)) {
             // 숫자 필드 처리
            newValue = parseFloat(value);
        } else {
            newValue = value; // 문자열 또는 기본값 유지
        }

        setFormData(prev => ({ ...prev, [name]: newValue }));
    };

    // 2. Submission Handler (API 호출 및 에러 핸들링)
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateForm()) return; // 클라이언트 유효성 검사 통과 여부 확인

        setIsLoading(true);
        setReport(null);

        try {
            // 💡 실제 API 호출 시뮬레이션 (실제로는 fetch/axios 사용)
            const response = await new Promise<LossReportOutput>(resolve => setTimeout(() => resolve({
                is_critical: formData.risk_area_A_score > 70 && formData.client_hours > 10 && !formData.data_compliance_check,
                total_estimated_loss: parseFloat(formData.client_hours) * 55 + parseFloat(formData.risk_area_A_score), // Mock calculation
                risk_breakdown: { "Time": parseFloat(formData.client_hours) * 55, "RiskA": parseFloat(formData.risk_area_A_score) },
                disclaimer_required: true
            }), 1000));

            setReport(response);

        } catch (error: any) {
            // API 호출 실패 시 처리
            console.error("API Error:", error);
            alert(`시스템 오류 발생: ${error.message || '서버에 문의해주세요.'}`);
        } finally {
            setIsLoading(false);
        }
    };

    // 3. Critical Loss UI Rendering Logic (핵심)
    const renderReportUI = () => {
        if (!report) return null;

        const isCritical = report.is_critical;
        const lossAmount = report.total_estimated_loss;
        
        return (
            <div className={`p-6 rounded-lg ${isCritical ? 'bg-[#ffe0e3] border-4 border-[#cc3333]/80 shadow-2xl' : 'bg-white border border-gray-200'} transition duration-500`}
                 style={isCritical ? { boxShadow: '0 10px 30px rgba(204, 51, 51, 0.2)' } : undefined}>
                
                <div className="flex items-center mb-4">
                    {/* 시각적 경고 UI */}
                    <span className={`p-2 rounded-full mr-3 ${isCritical ? 'bg-[#cc3333] animate-pulse' : 'bg-green-100 text-green-700'}`}>
                        ⚠️ {isCritical ? 'CRITICAL LOSS DETECTED' : 'COMPLIANCE PASSED'}
                    </span>
                    <h2 className="text-2xl font-bold">손실 리스크 분석 보고서</h2>
                </div>

                {/* 핵심 손실 금액 표시 (Anti-Loss Hook) */}
                <div className={`p-4 mb-6 rounded-lg text-center ${isCritical ? 'bg-[#ffdddd]' : 'bg-indigo-50'} border-l-4 border-red-500`}>
                    <p className="text-sm font-semibold uppercase text-gray-600">예상 손실 규모 (Estimated Potential Loss)</p>
                    <h3 className={`text-5xl font-extrabold mt-1 ${isCritical ? 'text-[#cc3333] animate-[pulse_2s_infinite]' : 'text-indigo-700'}`}>
                        ${lossAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </h3>
                </div>

                {/* 상세 breakdown */}
                <h4 className="text-xl font-semibold mb-3">손실 요인 분석 (Loss Breakdown)</h4>
                <div className="space-y-2 text-sm">
                    <p>⏱️ **시간 노출 리스크:** ${report.risk_breakdown['Time']?.toFixed(2)}</p>
                    <p>🛡️ **법률/컴플라이언스 미준수 리스크:** ${report.risk_breakdown['RiskA']?.toFixed(2)}</p>
                </div>

                 {/* CTA - 법적 동의 강조 */}
                <div className="mt-8 p-4 bg-yellow-50 border-l-4 border-yellow-500 text-sm">
                    🚨 **경고:** 본 보고서는 법률 자문이 아니며, $49 Mini-Diagnostic Report$를 통해 사전에 리스크를 진단하는 것이 필수적입니다. (Disclaimer Gatekeeping)
                </div>

            </div>
        );
    };


    return (
        <div className="max-w-xl mx-auto p-8 bg-gray-50 shadow-lg rounded-xl">
            <h1 className="text-3xl font-extrabold mb-6 text-center text-gray-800">⚖️ Loss Scorecard 진단 시스템</h1>
            <p className="mb-8 text-center text-sm text-gray-500">데이터 무결성을 체크하고, 예상 손실을 계산하세요.</p>

            {/* 입력 폼 */}
            <form onSubmit={handleSubmit} className="space-y-6 p-6 bg-white rounded-lg shadow-md">
                <h2 className="text-xl font-bold border-b pb-2 mb-4">1. 리스크 데이터 입력</h2>

                {/* 1. 시간 노출 */}
                <InputField 
                    label="총 위험 노출 시간 (Hours)" 
                    name="client_hours" 
                    value={formData.client_hours} 
                    onChange={handleInputChange} 
                    error={validationErrors['client_hours']}
                />

                {/* 2. 리스크 점수 */}
                 <InputField 
                    label="법적 취약성 점수 (0-100)" 
                    name="risk_area_A_score" 
                    value={formData.risk_area_A_score} 
                    onChange={handleInputChange} 
                    error={validationErrors['risk_area_A_score']}
                />

                {/* 3. 컴플라이언스 체크 (Boolean) */}
                 <InputField 
                    label="법적 동의(Disclaimer) 완료 여부" 
                    name="data_compliance_check" 
                    value={formData.data_compliance_check} 
                    onChange={handleInputChange} 
                    error={validationErrors['data_compliance_check']}
                />

                {/* Submit Button */}
                <button
                    type="submit"
                    disabled={isLoading}
                    className={`w-full py-3 rounded-lg text-white font-bold transition duration-200 ${
                        isLoading ? 'bg-gray-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'
                    }`}
                >
                    {isLoading ? '⚙️ 분석 중... 데이터를 검증하고 있습니다.' : '손실 점수 계산 및 리포트 생성'}
                </button>
            </form>

            {/* 결과 출력 영역 */}
            <div className="mt-10">
                {renderReportUI()}
            </div>
        </div>
    );
};

export default LossScorecard;