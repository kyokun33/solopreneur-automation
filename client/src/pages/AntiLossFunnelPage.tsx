import React, { useState, useCallback } from 'react';
import styled, { css } from 'styled-components';
import LossCounterWidget from '../components/LossCounterWidget';
import LegalDisclaimerGate from '../components/LegalDisclaimerGate';

// 🎨 Designer가 정의한 Color Palette를 사용합니다.
const Theme = {
  'brand': {
    'primary': '#0066CC',
    'secondary': '#F5F5F7',
    'text_default': '#1D1D1F'
  },
  'risk_state': {
    'warning_red': '#CC3333',
    'critical_danger': '#990000',
    'background_failure': "rgba(204, 51, 51, 0.1)"
  },
};

const PageContainer = styled.div`
  max-width: 1200px;
  margin: 40px auto;
  padding: 20px;
  font-family: 'Inter', sans-serif; /* Designer 스펙 준수 */
`;

const Header = styled.header`
    text-align: center;
    margin-bottom: 50px;
`;

const SectionCard = styled.div`
  background: white;
  padding: 40px;
  border-radius: 16px;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.05);
  margin-bottom: 30px;
`;

const StatusMessage = styled.p`
    padding: 20px;
    border-radius: 12px;
    font-weight: bold;
    text-align: center;
    background-color: ${props => props.$isError ? Theme['risk_state']['background_failure'] : '#e6f7ff'};
    color: ${props => props.$isError ? Theme['risk_state']['critical_danger'] : '#333'};
`;

interface FunnelState {
  stage: 'initial' | 'funneled' | 'failed' | 'completed';
}


const AntiLossFunnelPage: React.FC = () => {
  const [gameState, setGameState] = useState<FunnelState>('initial');
  const [apiError, setApiError] = useState(false);

  // --- 🛑 모의 백엔드 API 호출 함수 (핵심 로직) ---
  /**
   * 사용자의 진단 요청을 처리하는 가상의 백엔드 엔드포인트.
   * 이 함수가 실패 상태를 강제 시뮬레이션합니다.
   */
  const simulateDiagnosisApiCall = useCallback(async (): Promise<{ success: boolean, data?: any }> => {
    console.log("Attempting API call...");
    // 3초 지연을 주어 사용자가 기다리는 느낌과 함께 로딩 상태를 부여합니다.
    await new Promise(resolve => setTimeout(resolve, 2000));

    // **[Critical Logic] 실패 시나리오 강제 트리거**
    if (Math.random() < 0.4) { // 40% 확률로 실패하게 설정하여 테스트 환경을 구성합니다.
      console.error("Simulated API Failure: 403 Forbidden");
      return { success: false, error: "API_ERROR_403" };
    }

    // 성공 시나리오
    return { success: true, data: { reportId: 'XYZ123', predictedLoss: 1500 } };
  }, []);


  const handleStartFunnel = async () => {
    setApiError(false); // 초기화
    setGameState('funneled');

    try {
      // 1. API 호출 시뮬레이션 (진단 과정)
      const result = await simulateDiagnosisApiCall();

      if (!result || !result.success) {
        throw new Error("API_ERROR_403"); // 실패 상태를 강제로 던짐
      }

      // 2. 성공했을 경우: Disclaimer Gate로 진입
      setGameState('funneled'); // 일단 funnelled로 유지하며 게이트가 작동하게 함
    } catch (error) {
      console.error("Funnel process failed:", error);
      setApiError(true);
      setGameState('failed');
    }
  };

  // 🟢 법적 동의 후 최종 결제 진행 핸들러
  const handleFinalCommit = () => {
    alert('🎉 시스템적으로 최종 구매가 확정되었습니다! (Success Path)');
    setGameState('completed');
  };


  // === Render Logic based on State ===

  let Content;

  if (gameState === 'initial') {
    Content = (
        <button 
            onClick={handleStartFunnel} 
            style={{ padding: '15px 40px', fontSize: '1.2rem', cursor: 'pointer' }}
        >
            진단 보고서 받기 (Loss Funnel 시작)
        </button>
    );
  } else if (gameState === 'failed') {
    Content = <LegalDisclaimerGate onProceed={() => setGameState('funneled')} />; // 실패 시 게이트가 떠야 함
  } else if (gameState === 'funneled' && !apiError) { 
    // 성공적으로 진입했으나 아직 최종 결제 전 상태: Disclaimer Gate 필수
    Content = <LegalDisclaimerGate onProceed={handleFinalCommit} />;
  } else if (gameState === 'completed') {
     Content = <h2 style={{ color: '#0066CC' }}>✅ 모든 프로세스가 정상적으로 완료되었습니다.</h2>;
  } else {
      // 로딩 또는 초기 진입 상태 처리
      Content = <p>진행 중... 시스템이 데이터를 분석하고 있습니다.</p>;
  }


  return (
    <PageContainer>
        <h1>📈 고고플랙스 Anti-Loss Funnel 시뮬레이터</h1>
        
        {/* 1. Loss Widget - 항상 표시되어 손실 인지 유도 */}
        <LossCounterWidget initialLossRate={55} />

        {/* 2. 핵심 프로세스 영역 */}
        <SectionCard>
            <h2>진단 및 구매 플로우</h2>
            
            {apiError && (
                <StatusMessage $isError={true}>🚨 시스템 오류 감지: 백엔드로부터 '403 Forbidden' 응답을 받았습니다. 법적 고지 게이트를 거쳐야 합니다. [근거: 지난 의사결정 로그]</StatusMessage>
            )}

            {Content}
        </SectionCard>
    </PageContainer>
  );
};

export default AntiLossFunnelPage;