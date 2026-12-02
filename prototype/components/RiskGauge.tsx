import React, { useState, useEffect } from 'react';

// API 응답 타입을 정의 (TypeScript 엄격 적용)
interface RiskResponse {
    new_score: number;
    current_state: string;
    status_message: string;
}

// 초기 상태 정의
const INITIAL_STATE = { score: 0, stage: 'initial' };

/**
 * Loss Counter 위젯 컴포넌트 (애니메이션 로직 포함)
 * @param targetValue - 카운트업할 최종 값 (0 ~ 100)
 */
const LossCounterWidget: React.FC<{ targetValue: number }> = ({ targetValue }) => {
    const [count, setCount] = useState(0);

    useEffect(() => {
        let start = 0;
        let duration = 1000; // 1초 동안 카운트업
        let startTime: number | null = null;

        const animate = (time: number) => {
            if (!startTime) startTime = time;
            const progress = Math.min(1, (time - startTime) / duration);
            setCount(Math.floor(targetValue * progress));
            requestAnimationFrame(animate);
        };

        // 애니메이션 시작
        const animationFrameId = requestAnimationFrame(animate);

        return () => cancelAnimationFrame(animationFrameId); // 클린업 함수
    }, [targetValue]);

    return <div className="text-7xl font-extrabold transition-all duration-300">{count}</div>;
};


/**
 * 핵심 리스크 게이지 컴포넌트 (State Transition Manager)
 */
const RiskGauge: React.FC<{ onAction: (actionType: string, payload: any) => void }> = ({ onAction });

RiskGauge = () => {
    // 로컬 상태 관리 (전역 상태 대신, 프로토타입 시뮬레이션용으로 사용)
    const [riskState, setRiskState] = useState(INITIAL_STATE);
    const [isLoading, setIsLoading] = useState(false);

    /**
     * API 호출을 시뮬레이션하고 리스크 게이지 상태를 업데이트하는 함수.
     */
    const handleStateUpdate = async (actionType: string, payload: any) => {
        if (isLoading) return;
        setIsLoading(true);
        console.log(`[API Call] Attempting update with action: ${actionType}`);

        try {
            // 실제로는 API 호출이 여기 들어갑니다. (fetch('/api/risk-update', ...))
            // 현재는 로컬 시뮬레이션을 위해 임시로 데이터를 반환합니다. [근거: CEO 지시]
            await new Promise(resolve => setTimeout(resolve, 800)); // API 지연 시간 시뮬레이션

            const simulatedResponse: RiskResponse = {
                new_score: Math.min(100, riskState.score + (actionType == 'data_input_success' ? 30 : 5)),
                current_state: actionType == 'initial_load' ? 'data_input' : 'loss_peak',
                status_message: f"Simulated success for {actionType}."
            };

            setRiskState(simulatedResponse);
            onAction(actionType, payload); // 상위 컴포넌트에 액션 알림 (로그 목적)

        } catch (error) {
            console.error("Failed to update risk score:", error);
        } finally {
            setIsLoading(false);
        }
    };


    // --- 뷰 로직: 리스크 점수에 따른 스타일링 및 메시지 결정 ---
    const getGaugeStyle = (score: number) => {
        if (score < 30) return 'bg-green-500'; // 안전함
        if (score < 70) return 'bg-yellow-600'; // 경고 시작
        return '#CC3333'; // 최대 리스크: 확정된 빨간색 [근거: Self-RAG]
    };

    const getMessage = (score: number, stage: string): React.ReactNode => {
        if (stage === 'initial') return <div>데이터 로드를 시작합니다...</div>;
        if (stage === 'data_input' && score < 30) return <div className="text-xl font-semibold">⚠️ 아직 리스크는 낮습니다. 더 깊이 파고들수록 위험합니다.</div>;
        if (stage === 'loss_peak') return <div className="text-2xl font-bold text-[#CC3333]">🚨 경고! 당신의 무한 책임(Unlimited Liability)은 지금 최고조에 달했습니다. 🚨</div>;
        return <div className="text-lg">리스크 점수 분석 중...</div>;
    };

    // --- 초기 로드 시뮬레이션 (Mount Hook) ---
    useEffect(() => {
        handleStateUpdate('initial_load', {});
    }, []);


    return (
        <div className="p-8 border rounded-xl shadow-2xl max-w-3xl mx-auto bg-white">
            <h2 className="text-3xl font-bold mb-6 text-center">🚨 고고플랙스 리스크 게이지</h2>
            
            {/* 1. 상태 메시지 영역 */}
            <div className={`p-4 rounded-lg mb-6 transition-colors duration-500 ${riskState.stage === 'loss_peak' ? 'bg-[#CC3333] text-white shadow-lg animate-pulse' : 'bg-gray-100'}`}>
                {getMessage(riskState.score, riskState.stage)}
            </div>

            {/* 2. 핵심 리스크 게이지 (Loss Counter) */}
            <div className="text-center mb-8 p-6 bg-gradient-to-b from-gray-50 to-white rounded-xl shadow-inner">
                <p className="text-lg text-gray-600 mb-4">현재 예상 리스크 점수 (Loss Score)</p>
                {/* Loss Counter 위젯 사용 */}
                <div className="flex justify-center items-baseline space-x-3">
                    <LossCounterWidget targetValue={riskState.score} />
                    <span className="text-2xl text-gray-500">점</span>
                </div>
            </div>

            {/* 3. 가상 사용자 액션 버튼 (테스트용) */}
            <div className="grid grid-cols-1 gap-4">
                <button 
                    onClick={() => handleStateUpdate('data_input_success', { data_length: 20 })}
                    disabled={isLoading}
                    className={`w-full py-3 rounded-xl font-semibold transition duration-300 ${isLoading ? 'bg-gray-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md'}`}
                >
                    {isLoading ? "처리 중..." : "✅ 정보 입력 성공 (위협도 증가)"}
                </button>

                <button 
                    onClick={() => handleStateUpdate('scroll_deep', { depth_ratio: 0.8 })}
                    disabled={isLoading}
                    className={`w-full py-3 rounded-xl font-semibold transition duration-300 ${isLoading ? 'bg-gray-400 cursor-not-allowed' : 'bg-yellow-600 hover:bg-yellow-700 text-white shadow-md'}`}
                >
                    {isLoading ? "처리 중..." : "🔎 깊이 스크롤 (무지함 탈출 시도)"}
                </button>
            </div>

        </div>
    );
};

export default RiskGauge;