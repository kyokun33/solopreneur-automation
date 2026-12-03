// src/components/QuickCheckWidget.tsx
import React, { useState, useCallback } from 'react';
import { ApiService } from '../services/mockApiService';

interface QuickCheckProps {
  onDiagnosisComplete: (score: number) => void;
}

const QuickCheckWidget: React.FC<QuickCheckProps> = ({ onDiagnosisComplete }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [currentScore, setCurrentScore] = useState(0);
  const [errorState, setErrorState] = useState<{ message: string; riskMessage: string } | null>(null);

  // 📈 리스크 점수 카운트업 시뮬레이션 로직 (Self-RAG의 애니메이션 원칙 준수)
  const simulateScoreUp = useCallback((targetScore: number) => {
    let current = 0;
    const interval = setInterval(() => {
      current += Math.ceil(Math.random() * 5); // 무작위 증가
      setCurrentScore(Math.min(current, targetScore));

      if (current >= targetScore) {
        clearInterval(interval);
      }
    }, 70);
  }, []);

  // ✨ 메인 진단 실행 핸들러
  const handleDiagnosis = useCallback(async () => {
    setIsLoading(true);
    setErrorState(null);
    setCurrentScore(0); // 초기화
    
    try {
      // 1. API 호출 시뮬레이션 (API Service Layer 사용)
      const result = await ApiService.calculateInitialRiskScore("user-123");

      if (!result.success) {
        throw new Error("INITIAL_FAIL"); // 명시적 에러 발생
      }

      // 2. 성공 시, 리스크 점수 애니메이션 시작
      const targetScore = Math.floor(Math.random() * 50) + 30;
      simulateScoreUp(targetScore);
      onDiagnosisComplete(targetScore); // 부모 컴포넌트에 최종 점수 전달

    } catch (e) {
      // 🚨 실패 시나리오 처리 및 법적 경고 노출
      const error = e as Error;
      setErrorState({
        message: `진단 실패: ${error.message}`,
        riskMessage: "❌ API 호출 중 오류가 발생했습니다. 이로 인해 리스크 진단이 불완전할 수 있습니다.",
      });
    } finally {
      setIsLoading(false);
    }
  }, [onDiagnosisComplete, simulateScoreUp]);

  // 🛒 최종 행동 유도 (CTA) 버튼 클릭 시뮬레이션
  const handleFinalAction = useCallback(async () => {
    if (!currentScore || currentScore === 0) return;

    setIsLoading(true);
    setErrorState(null);
    
    try {
      // 결제 트랜잭션 API 호출 (가장 중요한 테스트 지점)
      const result = await ApiService.submitFinalDiagnosisAndPayment(true); // isPaymentAttempt = true
      
      if (!result.success) {
        throw new Error("PAYMENT_FAIL"); 
      }

      alert(`✅ 최종 진단 완료! ${result.legalRiskMessage}`);

    } catch (e) {
      setErrorState({
        message: "최종 처리 실패: 시스템 오류가 감지되었습니다.",
        riskMessage: `🛑 법적 경고: 결제 트랜잭션이 실패했습니다. 책임액 계산을 위해 재시도하거나, 별도의 인증 절차를 밟으셔야 합니다.`,
      });
    } finally {
      setIsLoading(false);
    }
  }, [currentScore]);


  return (
    <div className="widget-container p-6 border rounded-lg shadow-xl bg-gray-50">
      <h3 className="text-2xl font-bold mb-4 text-[#CC3333]">⚠️ 리스크 진단 게이지</h3>
      <p className="mb-6 text-sm text-gray-600" 
         aria-label="이 위젯은 사용자의 법적 책임 예상치를 시각화합니다.">
        {/* Self-RAG 원칙 반영: 이 위젯은 단순 카운터가 아닌, 사용자 손실 인지(Loss Awareness)를 유도하는 핵심 전환 장치입니다. */}
      </p>

      {errorState ? (
        <div className="bg-red-100 border-l-4 border-[#CC3333] p-4 mb-6" role="alert">
          <p className="text-sm text-gray-700">{errorState.message}</p>
          <p className="mt-1 text-lg font-bold text-[#CC3333]">🚨 {errorState.riskMessage}</p>
        </div>
      ) : (
        <>
          {/* 리스크 점수 표시 영역 */}
          <div className="text-center my-8 p-6 bg-white border rounded-lg">
            <p className="text-xl text-gray-500 mb-2">현재 예상 리스크 포인트</p>
            <h1 className={`text-7xl font-extrabold transition-all duration-300 ${isLoading ? 'text-transparent bg-clip-text' : ''}`}>
              {currentScore > 0 ? `${currentScore}` : '--'}
              <span className="text-4xl ml-2 text-gray-500">점</span>
            </h1>
          </div>

          {/* 버튼 영역 (CTA) */}
          <div className="flex flex-col space-y-4">
            <button 
                onClick={handleDiagnosis} 
                disabled={isLoading}
                className={`w-full py-3 rounded-xl font-bold transition duration-200 ${isLoading ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#CC3333] hover:bg-[#B83333] text-white shadow-lg'} ${currentScore === 0 && !errorState ? 'opacity-70' : ''}`}
            >
                {isLoading ? '진단 중...' : '🔍 리스크 점수 확인 (시작)'}
            </button>

            <button 
                onClick={handleFinalAction} 
                disabled={!currentScore || isLoading}
                className={`w-full py-3 rounded-xl font-bold transition duration-200 ${!currentScore || isLoading ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#007bff] hover:bg-[#0056b3] text-white shadow-lg'}`}
            >
                {isLoading ? '결제 처리 중...' : '💳 최종 리스크 점수 확정 및 법적 검토 진행'}
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default QuickCheckWidget;