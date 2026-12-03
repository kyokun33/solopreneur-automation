import React, { useState, useCallback } from 'react';
import axios from 'axios';

// 1. API 응답 스키마 정의 (Backend와의 계약)
interface WidgetOutput {
    status_emoji: string;
    risk_level: string; // Safe, Warning, Critical
    headline_copy: string;
    cta_button_text: string;
    loss_breakdown_data: { time: number; liability: number };
}

// 2. 컴포넌트 정의
const RiskAlertWidget: React.FC = () => {
    const [riskScore, setRiskScore] = useState<number>(45); // 초기 테스트 점수 (Warning)
    const [widgetData, setWidgetData] = useState<WidgetOutput | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);

    // API 호출 및 상태 업데이트 로직 (가장 중요한 부분)
    const fetchRiskStatus = useCallback(async (score: number) => {
        setIsLoading(true);
        setWidgetData(null); // 로딩 시작 시 데이터 초기화
        try {
            // 실제 배포 시에는 API URL을 환경 변수로 관리해야 합니다. [근거: 코딩 원칙]
            const response = await axios.post("http://localhost:8000/api/risk-score", 
                                              { score: score });
            
            setWidgetData(response.data);
        } catch (error) {
            console.error("Failed to fetch risk status:", error);
            alert("API 호출에 실패했습니다. Mock Backend를 확인해주세요.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    // 사용자 상호작용을 위한 테스트 기능 (PoC 목적)
    const handleScoreChange = (score: number) => {
        setRiskScore(score);
        fetchRiskStatus(score); // 점수 변경 즉시 API 호출하여 UI 업데이트 시뮬레이션
    };

    // 3. 로직 기반 스타일링 및 렌더링
    const getStyleClasses = (level: string) => {
        switch (level) {
            case 'Safe': return "bg-green-50 border-l-4 border-green-500";
            case 'Warning': return "bg-yellow-50 border-l-4 border-yellow-500";
            case 'Critical': return "bg-red-100 border-l-4 border-red-600 shadow-xl"; // Critical은 그림자 강조
            default: return "";
        }
    };

    return (
        <div className="p-8 max-w-3xl mx-auto bg-white rounded-lg shadow-2xl">
            <h2 className="text-2xl font-bold mb-6 text-gray-900">🚨 Red Alert Funnel Widget PoC</h2>

            {/* 🔴 핵심 위젯 영역 */}
            <div className={`p-6 ${getStyleClasses(widgetData?.risk_level || 'Safe')} rounded-md transition-all duration-500 mb-8`}>
                <div className="flex items-center mb-4">
                    <h3 className="text-xl font-semibold mr-2">{widgetData?.status_emoji}</h3>
                    <p className={`text-sm uppercase tracking-wider ${widgetData?.risk_level === 'Critical' ? 'text-red-700' : 'text-gray-600'}`}>
                        {`Risk Level: ${widgetData?.risk_level}`}
                    </p>
                </div>
                <h4 className="text-3xl font-extrabold text-gray-900 mb-3">{widgetData?.headline_copy}</h4>
                
                <div className="mt-6 pt-4 border-t flex justify-between items-center">
                    {/* CTA Button */}
                    <button 
                        className={`px-8 py-3 rounded-lg text-white font-bold transition duration-300 ${widgetData?.risk_level === 'Critical' ? 'bg-red-700 hover:bg-red-800 shadow-md' : 'bg-blue-600 hover:bg-blue-700'}`}
                        onClick={() => alert(`CTA Clicked: ${widgetData?.cta_button_text}`)}
                    >
                        {widgetData?.cta_button_text}
                    </button>

                    {/* Loss Breakdown (Visualization Placeholder) */}
                    <div className="text-sm text-gray-600">
                        [Loss Detail: Time={widgetData?.loss_breakdown_data.time.toFixed(1)}h | Liability=${widgetData?.loss_breakdown_data.liability.toFixed(2)}]
                    </div>
                </div>
            </div>

            {/* 🧪 테스트 및 디버깅 UI (PoC 전용) */}
            <div className="mt-8 p-5 bg-gray-50 rounded-lg border">
                <h3 className="text-lg font-semibold mb-3">🔬 PoC 테스트 컨트롤</h3>
                <p className="text-sm text-gray-600 mb-4">점수를 변경하고 'Update Widget'을 눌러 API 호출 및 UI 변화를 시뮬레이션하세요.</p>
                <div className="flex space-x-4">
                    {['15', '45', '85'].map(score => (
                        <button 
                            key={score}
                            onClick={() => handleScoreChange(parseInt(score))}
                            className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition"
                        >
                            점수 {score}로 설정 (테스트)
                        </button>
                    ))}
                </div>
            </div>

            {/* 로딩 상태 처리 */}
            {isLoading && <p className="text-center text-blue-600 mt-8">⚙️ API 호출 중... 리스크 점수 데이터를 분석하는 중입니다.</p>}
        </div>
    );
};

export default RiskAlertWidget;