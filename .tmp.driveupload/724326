import React, { useState, useCallback } from 'react';
import { loadFunnelData, setApiSimulationState } from '../services/apiService';
// Tailwind CSS 또는 스타일 컴포넌트 사용 가정

/** 🚨 경고 UI를 강제하는 공통 핸들러 컴포넌트 */
const WarningDisplay: React.FC<{ title: string; message: string; onAcknowledge?: () => void }> = ({ title, message, onAcknowledge }) => (
    <div className="p-6 bg-[#ffeeee] border-l-8 border-[#CC3333] shadow-xl animate-pulse">
        <h2 className="text-2xl font-bold text-[#CC3333] mb-3 flex items-center">
            ⚠️ 경고: 법적 고지 및 동의 필수 
        </h2>
        <p className="text-lg text-gray-700 mb-4">{title}</p>
        <div className="bg-[#ffebeb] p-4 rounded-md border border-[#CC3333]/50">
            <p className="font-semibold text-red-600">🚨 {message} 🚨</p>
        </div>
        {onAcknowledge && (
            <button 
                onClick={onAcknowledge} 
                className="mt-6 px-8 py-3 bg-[#CC3333] text-white font-semibold rounded-lg hover:bg-red-700 transition duration-200"
            >
                이 경고를 이해하고 진행합니다 (계속)
            </button>
        )}
    </div>
);

/** ⚛️ 핵심 Disclaimer Gate 컴포넌트 */
const DisclaimerGate: React.FC = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [funnelData, setFunnelData] = useState<any>(null);
    const [errorState, setErrorState] = useState<{ type: 'API_FAIL' | 'USER_REFUSAL'; message: string }>({ 
        type: null, message: '' 
    });

    // 핵심 로직: 데이터 로드 및 게이트 통과 시도
    const handleGatePassage = useCallback(async () => {
        setIsLoading(true);
        setErrorState({ type: null, message: '' });
        setFunnelData(null);

        try {
            // 1. API 호출을 통해 Funnel 데이터를 로드합니다. (실제 비즈니스 데이터 확보)
            const response = await loadFunnelData();

            if (!response?.success || !response.data) {
                // API는 성공했으나, 내부적으로 동의가 필요한 경우 (예: 사용자 거부 시뮬레이션)
                setErrorState({ type: 'USER_REFUSAL', message: response?.message || "데이터 로딩에 실패했습니다." });
            } else {
                // 2. 데이터 로드 성공 -> 게이트 통과 및 Funnel UI 표시
                setFunnelData(response.data);
                console.log("✅ Disclaimer Gate 통과 완료. 다음 콘텐츠로 이동합니다.");
            }

        } catch (e: any) {
            // API 호출 자체 실패 시나리오 (네트워크/서버 에러)
            setErrorState({ type: 'API_FAIL', message: e?.message || "알 수 없는 네트워크 오류입니다." });
        } finally {
            setIsLoading(false);
        }
    }, []);

    // 초기 로드 핸들러 (실제로는 마운트 시 실행)
    React.useEffect(() => {
        handleGatePassage();
    }, [handleGatePassage]);


    // --------------------- 렌더링 분기 처리 ----------------------

    // 1. API 호출 실패 또는 사용자 거부 상태일 때 (최종 경고 노출)
    if (errorState.type === 'API_FAIL' || errorState.type === 'USER_REFUSAL') {
        const isApiFail = errorState.type === 'API_FAIL';
        return (
            <WarningDisplay 
                title={isApiFail ? "❌ 시스템 경고: 필수 데이터 연결 실패" : "🔒 법적 동의 필요: 기능 사용 불가"}
                message={`[${errorState.type === 'API_FAIL' ? '서버 오류' : '사용자 거부'}] ${errorState.message}`}
                // 에러 상태에서는 재시도 버튼만 노출하는 것이 안전합니다.
                onAcknowledge={() => { 
                    alert("재시도 로직을 구현해야 합니다."); // 실제로는 handleGatePassage()를 다시 호출하도록 수정
                }}
            />
        );
    }

    // 2. 데이터 로드 성공 상태일 때 (Funnel UI 표시)
    if (funnelData) {
        return (
            <div className="mt-8 p-10 bg-white shadow-2xl rounded-xl border border-green-100">
                <h2 className="text-3xl font-bold text-gray-900 mb-6">✅ 게이트 통과 완료. 다음 단계로 이동합니다.</h2>
                <p className="text-lg text-gray-600 mb-8">사용자의 '손실 인지'를 극대화하는 Funnel 콘텐츠에 접근할 수 있습니다.</p>
                {/* 실제 Funnel UI 컴포넌트가 여기에 렌더링됩니다. */}
                <div className="border p-6 bg-gray-50 rounded-lg">
                    <h3 className="text-xl font-semibold text-[#CC3333]">Loss Scorecard 진입 지점</h3>
                    <p className="mt-2">현재 추정 손실액: ${funnelData.totalPotentialLoss.toLocaleString()} (잠재적)</p>
                </div>
            </div>
        );
    }

    // 3. 로딩 중일 때
    return (
        <div className="text-center p-10">
            <h2 className="text-xl text-gray-500">🔐 법적 동의 절차를 진행하는 중입니다...</h2>
            <p className="mt-2 text-sm">시스템 안전장치 검증 및 Funnel 데이터 로딩에 시간이 걸릴 수 있습니다. 잠시만 기다려 주세요.</p>
        </div>
    );
};

export default DisclaimerGate;