// AntiLossFunnelPage.tsx - Funnel 전체 흐름을 제어하는 메인 컨테이너 컴포넌트
import React, { useState, useEffect } from 'react';
import { LossCounterWidget } from './FunnelGateway/LossCounterWidget';
import { TimerDisplay } from './FunnelGateway/TimerDisplay';
import { FunnelGatewayComponent } from './FunnelGateway/FunnelGatewayComponent';

// --- 타입 정의 (TypeScript 강제) ---
interface AnalysisResult {
    estimatedLoss: number; // 예상 손실액
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH'; // 리스크 레벨
    recommendationTitle: string; // 권고 제목
}

// -----------------------------------
// [Mock API Service] - 실제 백엔드 호출을 대신하는 모의 함수
// E2E 테스트 시, 이 함수의 로직만 수정하면 Funnel의 모든 결과가 바뀝니다.
const mockApiCall = async (userAction: string): Promise<AnalysisResult> => {
    console.log(`[Mock API] Receiving user action: ${userAction}`);
    return new Promise(resolve => {
        setTimeout(() => { // 1초 지연 시뮬레이션
            let result: AnalysisResult;

            if (userAction === 'click_gateway') {
                // Funnel Gateway 진입 성공 시, 가장 높은 리스크를 가정합니다.
                result = {
                    estimatedLoss: Math.floor(Math.random() * 200) + 300, // 300~500만원 사이의 임의 값
                    riskLevel: 'HIGH',
                    recommendationTitle: "⚠️ 긴급 진단 필요: 데이터 무결성 손실 리스크가 감지되었습니다."
                };
            } else {
                // 다른 액션 (예: 단순 페이지 조회) 시 낮은 리스크 가정
                 result = {
                    estimatedLoss: 100,
                    riskLevel: 'LOW',
                    recommendationTitle: "데이터는 안정적입니다. 정기 점검을 권장합니다."
                };
            }
            resolve(result);
        }, 1500); // API 로딩 시간 시뮬레이션 (1.5초)
    });
};

// -----------------------------------
const AntiLossFunnelPage: React.FC = () => {
    const [loading, setLoading] = useState<boolean>(false);
    const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
    const [userActionHistory, setUserActionHistory] = useState<string>('');

    // 1. Funnel 시작 시 (마운트) 초기 로직 실행 (선택 사항: 최초 진단 유도)
    useEffect(() => {
        setAnalysisResult(null);
    }, []);


    // 2. 핵심 핸들러: 사용자가 Funnel Gateway 버튼을 눌렀을 때 호출됨
    const handleGatewayClick = async () => {
        if (loading) return; // 이미 로딩 중이면 재진입 방지

        setLoading(true);
        setAnalysisResult(null);
        setUserActionHistory('click_gateway'); 

        try {
            // A. 모의 API 호출을 통해 '분석 데이터'를 받아옴 (이 부분이 핵심 E2E 테스트 지점)
            const result = await mockApiCall('click_gateway'); 
            setAnalysisResult(result);

            // B. 분석 완료 후, 결과값을 기반으로 UI 상태 업데이트 및 리렌더링 트리거
        } catch (error) {
            console.error("Funnel Analysis Failed:", error);
            alert("시스템 오류가 발생했습니다. 관리자에게 문의하세요.");
        } finally {
            setLoading(false); // 로딩 종료
        }
    };

    // 3. Funnel 진입 성공/실패 시 표시할 최종 결과 섹션
    const renderResultSection = () => {
        if (!analysisResult) return null;

        const colorClass = analysisResult.riskLevel === 'HIGH' ? "bg-red-100 border-red-500 text-red-800" : "bg-green-100 border-green-500 text-green-800";
        
        return (
            <div className={`p-6 mt-8 rounded-xl shadow-lg border ${colorClass}`}>
                <h2 className="text-3xl font-bold mb-4">✅ 분석 완료: 최종 리스크 보고서</h2>
                <p className="text-xl mb-2"><strong>발견된 리스크 레벨:</strong> {analysisResult.riskLevel} (🔴{analysisResult.riskLevel === 'HIGH' ? "즉시 조치 필요" : "정상"})</p>
                <p className="text-lg italic mt-4">'{analysisResult.recommendationTitle}'</p>
                <button 
                    className="mt-6 px-8 py-3 bg-[#CC3333] text-white font-bold rounded-xl hover:bg-red-700 transition duration-200"
                    onClick={() => alert("실제 유료 진단 보고서 요청 페이지로 리디렉션됩니다.")}
                >
                    🚨 위험 감지! [유료 진단 보고서] 즉시 요청하기 🚀
                </button>
            </div>
        );
    };


    return (
        <div className="max-w-4xl mx-auto p-8 bg-white shadow-2xl rounded-lg">
            <h1 className="text-4xl font-extrabold mb-6 text-[#1D1D1F]">🛡️ 데이터 무결성 리스크 진단 시스템</h1>

            {/* ----------------------------------- */}
            {/* STATE 1: Loss Counter Widget (항상 표시) */}
            <div className="mb-8 p-4 border-b pb-6">
                <h2 className="text-2xl font-semibold mb-3 text-[#CC3333]">🚨 현재 추정 위험 지표</h2>
                <LossCounterWidget /> {/* 컴포넌트 재사용 */}
            </div>

             {/* ----------------------------------- */}
            {/* STATE 2: Funnel Gateway (상태 변화를 유발하는 핵심 위젯) */}
            <div className="mb-8 p-4 border-b pb-6">
                <h2 className="text-2xl font-semibold mb-3 text-[#1D1D1F]">📊 데이터 리스크 분석 게이트웨이</h2>
                <FunnelGatewayComponent 
                    onAnalysisClick={handleGatewayClick} // 핵심 액션 연결
                    isLoading={loading}
                />
            </div>

            {/* ----------------------------------- */}
            {/* STATE 3: 최종 결과 보고서 (API 호출 후만 표시) */}
            {analysisResult ? renderResultSection() : loading ? (
                 <div className="text-center p-10">
                    <h2 className="text-2xl font-semibold mb-4 text-[#CC3333]">🔍 전문 분석가 모드: 데이터 프로파일링 중...</h2>
                    <TimerDisplay /> {/* 로딩 상태에서 타이머 표시 */}
                 </div>
            ) : (
                <div className="text-center p-10 bg-gray-50 rounded-lg text-gray-600">
                    <p>게이트웨이 분석을 시작하려면 위의 버튼을 클릭하여 위험 진단을 요청해 주세요.</p>
                </div>
            )}

        </div>
    );
};

export default AntiLossFunnelPage;