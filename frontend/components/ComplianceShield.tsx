// frontend/components/ComplianceShield.tsx
import React, { useState, useEffect } from 'react';
import { fetchAndUpdateRiskScore, AssessmentData } from '../api/risk-score';

// --- 타입 정의 및 상수 ---
interface RiskState {
    score: number; // 0 ~ 100
    isAlert: boolean; // 경고 상태 여부
}

const INITIAL_STATE: RiskState = { score: 50, isAlert: false };
const USERNAME = "testuser"; // 테스트용 하드코딩 (실제는 Context/Auth에서 가져와야 함)

/**
 * 리스크 점수에 따라 UI의 경고 레벨과 색상을 결정합니다.
 */
const getRiskLevelClasses = (score: number): { className: string; text: string } => {
    if (score >= 75) {
        return { className: "bg-red-600/80 animate-pulse shadow-red-900", text: "🚨 심각한 법적 리스크 경고" }; // 가장 높은 공포감 유도
    } else if (score >= 50) {
        return { className: "bg-yellow-600/80 shadow-yellow-900", text: "⚠️ 주의: 점검 필요 구간입니다." }; // 중간 경고
    } else {
        return { className: "bg-green-600/80 shadow-green-900", text: "🟢 현재 리스크는 관리 가능한 수준입니다." }; // 안심 유도 (진단 필요성 낮춤)
    }
};

/**
 * Compliant Shield 컴포넌트: 사용자의 법적 리스크 점수를 시각화하고 진단을 요청합니다.
 */
const ComplianceShield: React.FC = () => {
    const [riskState, setRiskState] = useState<RiskState>(INITIAL_STATE);
    const [isLoading, setIsLoading] = useState(false);

    // 1. 초기 로드 시 점수 불러오기 (Side Effect)
    useEffect(() => {
        const loadInitialScore = async () => {
            setIsLoading(true);
            try {
                const score = await fetchCurrentRiskScore(USERNAME);
                setRiskState({ score: score, isAlert: score >= 75 });
            } catch (error) {
                console.error("Failed to load initial risk score:", error);
            } finally {
                setIsLoading(false);
            }
        };
        loadInitialScore();
    }, []);

    // 2. 리스크 점수 업데이트 핸들러 (핵심 Funnel 트리거)
    const handleAssessmentSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isLoading) return;

        setIsLoading(true);
        
        // Mock 데이터 제출 (실제로는 폼 값에서 가져와야 함)
        const assessmentData: AssessmentData = {
            AI_usage: 'High', // 의도적으로 리스크를 높게 설정하여 Funnel을 유도합니다.
            Data_storage: 'Unsecured'
        };

        try {
            // API 호출 (원자성 트랜잭션 시뮬레이션)
            const newScore = await fetchAndUpdateRiskScore(USERNAME, assessmentData);
            
            if (newScore !== null) {
                setRiskState({ score: newScore, isAlert: newScore >= 75 });
                alert(`✅ 리스크 점수 업데이트 완료! 새로운 점수는 ${Math.round(newScore)}점입니다.`);
            } else {
                alert("❌ 서버 오류로 리스크 점수 업데이트에 실패했습니다. 나중에 다시 시도해 주세요.");
            }

        } catch (error) {
            console.error("Submission error:", error);
            alert("🚨 네트워크 연결에 문제가 발생했습니다. 잠시 후 다시 시도하세요.");
        } finally {
            setIsLoading(false);
        }
    };

    // 리스크 레벨 클래스 계산 및 텍스트 추출
    const riskClasses = getRiskLevelClasses(riskState.score);

    return (
        <div className="p-8 max-w-4xl mx-auto bg-white shadow-2xl rounded-xl border border-gray-100 mt-10">
            <h2 className="text-3xl font-extrabold text-gray-900 mb-4 tracking-tight">
                🛡️ Compliance Shield: 법적 리스크 점수 진단
            </h2>
            <p className="text-lg text-gray-600 mb-8 border-b pb-4">
                현재 귀하의 디지털 활동이 '무한 책임(Unlimited Liability)' 관점에서 얼마나 취약한지, 
                정량적 리스크 점수로 진단합니다. 이 수치는 법률 전문가에게 상담받아야 하는 시급성을 알려줍니다.
            </p>

            {/* 1. 핵심 위젯 섹션: 원자성 결과를 보여주는 곳 */}
            <div className={`relative p-8 rounded-xl shadow-2xl transition duration-500 transform ${riskClasses.className}`}>
                <div className="flex flex-col items-center text-center">
                    <p className="text-xl font-semibold mb-2 text-white/90">현재 리스크 레벨</p>
                    {/* 점수 숫자를 크게 표시하고, 애니메이션 효과를 줍니다. */}
                    <div className="text-[8rem] font-extrabold transition duration-700 transform scale-100">
                        {Math.round(riskState.score)} <span className="text-4xl text-white/90">점</span>
                    </div>
                    <p className="mt-3 text-2xl font-bold text-white">{riskClasses.text}</p>
                </div>

                {/* 2. CTA Funnel 트리거 (가장 눈에 띄게) */}
                <div className="mt-10 pt-6 border-t border-white/50">
                    {!isLoading && (
                        <button
                            onClick={handleAssessmentSubmit}
                            disabled={isLoading}
                            className={`w-full py-4 px-8 text-lg font-bold rounded-xl transition duration-300 ${
                                riskState.isAlert ? 'bg-red-700 hover:bg-red-800' : 'bg-indigo-600 hover:bg-indigo-700'
                            } text-white shadow-lg transform hover:scale-[1.02]`}
                        >
                            {isLoading ? '진단 중... 원자성 검증 필요...' : '지금 리스크 점수 재평가 및 진단 보고서 요청 (무료)'}
                        </button>
                    )}
                </div>
            </div>

            {/* 3. 입력 및 시나리오 섹션 */}
            <div className="mt-10 p-6 bg-gray-50 rounded-lg border">
                <h3 className="text-xl font-bold text-gray-800 mb-4">💡 리스크 평가를 위한 데이터 입력 (시뮬레이션)</h3>
                <form onSubmit={handleAssessmentSubmit} className="space-y-6">
                    {/* Input 1: AI 사용 정도 */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">AI 활용 빈도 (법적 책임 연관성)</label>
                        <select className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md">
                            <option value="Low">낮음 (일상적 참고)</option>
                            <option value="Medium">중간 (업무 보조 활용)</option>
                            <option value="High">높음 (핵심 의사결정 및 법률 검토 대용)</option> {/* Funnel 유도 */}
                        </select>
                    </div>

                     {/* Input 2: 데이터 저장 보안 상태 */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">민감 데이터 저장 방식 (규제 준수)</label>
                        <select className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md">
                            <option value="Secured">보안 솔루션 사용 (암호화, 접근 제어)</option>
                            <option value="Unsecured">개인 기기/클라우드 임시 저장 (비규제 영역)</option> {/* Funnel 유도 */}
                        </select>
                    </div>

                    {/* Submit 버튼은 위에서 이미 처리했으므로 여기서는 제거하거나 폼의 기본 제출을 막습니다. */}
                </form>
            </div>
        </div>
    );
};

export default ComplianceShield;