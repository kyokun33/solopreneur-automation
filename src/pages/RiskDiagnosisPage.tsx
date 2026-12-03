// src/pages/RiskDiagnosisPage.tsx
import React, { useState } from 'react';
import QuickCheckWidget from '../components/QuickCheckWidget';

const RiskDiagnosisPage: React.FC = () => {
  const [lastCalculatedScore, setLastCalculatedScore] = useState(0);

  // QuickCheckWidget에서 최종 점수를 받을 때 호출되는 콜백 함수
  const handleDiagnosisComplete = (score: number) => {
    setLastCalculatedScore(score);
    console.log(`[Parent Component] 리스크 스코어 업데이트 완료: ${score}점`);
    // 이 지점에서 Funnel의 다음 단계로 이동하는 로직을 추가할 수 있습니다.
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <header className="mb-12 border-b pb-4">
        <h1 className="text-4xl font-extrabold text-[#CC3333]">🚨 당신의 법적 리스크 진단 보고서</h1>
        <p className="text-gray-600 mt-2">AI가 놓친, 사용자의 무한 책임(Unlimited Liability)을 계산합니다.</p>
      </header>

      {/* 🎯 핵심 컴포넌트 배치: QuickCheckWidget */}
      <div className="max-w-3xl mx-auto mb-16">
        <QuickCheckWidget onDiagnosisComplete={handleDiagnosisComplete} />
      </div>
      
      {/* 📄 추가 설명 섹션 (Funnel의 보조 콘텐츠) */}
      <div className="max-w-4xl mx-auto bg-white p-8 rounded-lg shadow-md">
        <h2 className="text-3xl font-bold mb-6 text-[#CC3333]">🧐 리스크 진단에 대한 이해가 필수입니다.</h2>
        <p className="mb-4 text-gray-700">
          본 시스템은 단순한 예측 모델이 아닙니다. 사용자가 일상적으로 인지하지 못하는 법적 '사각지대'를 수치화하여 제시합니다. 
        </p>
        <div className="p-3 bg-yellow-50 border-l-4 border-yellow-500 text-sm text-gray-700">
          <strong>[기술 주의사항]</strong>: 위젯의 모든 계산 과정은 `mockApiService.ts`에 정의된 계약(Contract)을 따르며, 실제 API 연동 시 예외 처리 로직이 이 구조를 기반으로 작동합니다. 
        </div>
      </div>
    </div>
  );
};

export default RiskDiagnosisPage;