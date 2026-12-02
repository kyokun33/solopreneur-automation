import React, { useState } from 'react';
import RiskGauge from '../components/RiskGauge';

// Mock API 호출을 위한 간단한 핸들러 (실제로는 서버 통신)
const handleAction = (actionType: string, payload: any) => {
    console.log(`[MAIN PAGE] Received action: ${actionType} with payload:`, payload);
    alert(`상위 컴포넌트에서 액션 감지: ${actionType}. API 호출을 통해 리스크 게이지를 업데이트합니다.`);
};

const HomePage = () => {
    return (
        <div className="min-h-screen bg-gray-50 py-12">
            <header className="text-center mb-12 pt-8">
                <h1 className="text-4xl font-extrabold text-[#CC3333]">고고플랙스 Anti-Loss Funnel MVP</h1>
                <p className="text-lg text-gray-600 mt-2">당신의 데이터 리스크를 점검하세요.</p>
            </header>

            {/* RiskGauge 컴포넌트 배치 및 상위 로직 연결 */}
            <div className="pt-8 pb-12">
                <RiskGauge onAction={handleAction} />
            </div>
        </div>
    );
};

export default HomePage;