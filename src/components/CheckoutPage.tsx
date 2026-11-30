import React, { useState, useCallback } from 'react';
import useLossCalculator, { LossState } from '../hooks/useLossCalculator'; // 👈 Hook 임포트 가정

// Define the props structure for the Checkout Page (if needed)
interface CheckoutPageProps {}

/**
 * @component CheckoutPage
 * @description 최종 결제 플로우를 담당하는 컴포넌트. 손실 점수 변화에 따른 상태 기반 UX 이벤트를 트리거합니다.
 */
const CheckoutPage: React.FC<CheckoutPageProps> = () => {
  // 1. 핵심 로직 연결: useLossCalculator 훅을 사용하여 실시간 Loss State를 가져옵니다.
  const [lossState, setLossState] = useState<LossState>(/* 초기 상태 정의 */);
  const calculateLossScore = useLossCalculator(); // 이 훅은 내부적으로 lossTotal과 state 변화를 관리한다고 가정합니다.

  // 가상의 손실 증가 시뮬레이션 함수 (테스트용)
  const simulateLossIncrease = useCallback(() => {
    // 실제 서비스에서는 사용자의 액션(예: 다음 단계 진입 버튼 클릭, 정보 입력 등)에 의해 호출되어야 합니다.
    console.log("--- [ACTION] 사용자 상호작용 감지: 손실 점수 증가 시도 ---");
    
    // 가상의 새로운 Loss Score를 전달하여 훅을 강제로 업데이트하고 상태 변화를 테스트합니다.
    const newScore = Math.floor(Math.random() * 100) + 1; // 임시 랜덤 값
    setLossState(prev => ({ ...prev, lossTotal: newScore }));

  }, []);


  // 2. 핵심 로직을 통한 상태 변화 감지 및 이벤트 트리거 (The Core Logic)
  const handleCheckoutProcess = () => {
    // 실제로 calculateLossScore()를 호출하여 최신 상태를 얻거나,
    // 혹은 외부 API 콜에 의해 점수가 업데이트되는 시뮬레이션이 필요합니다.

    // 🟢 Loss State 변화 감지 및 UI/UX 이벤트 트리거 로직
    if (calculateLossScore().state === 'CRITICAL') {
      // Critical Loss 발생 시: 강제 애니메이션, 경고 사운드 재생, CTA 비활성화 등 최고 강도의 이벤트를 실행합니다.
      console.warn("🚨 [UI/UX EVENT TRIGGERED] CRITICAL LOSS DETECTED! (사이버 사이렌 API 호출)");
      // 예: triggerGlitchEffect('critical');
    } else if (calculateLossScore().state === 'WARNING') {
      // Warning Loss 발생 시: 경고색 강조, 미세한 진동(Pulse) 효과 적용.
      console.log("⚠️ [UI/UX EVENT TRIGGERED] WARNING LOSS DETECTED! (경고 애니메이션 활성화)");
    } else if (calculateLossScore().state === 'INITIAL') {
       // 초기 상태: 정상적인 플로우 유지.
      console.info("[INFO] Initial State maintained.");
    }

    // 3. 최종 결제 로직 실행 및 API 호출 시뮬레이션
    if (lossState.lossTotal > 0) {
        alert(`결제를 진행합니다. 예상 손실액: $${Math.round(lossState.lossTotal)}`);
        // 여기에 실제 Payment Gateway API 호출 코드가 들어갑니다.
    } else {
        console.error("❌ 결제 실패: 데이터 누락 또는 초기화 오류.");
    }
  };

  return (
    <div className="checkout-container">
      <h1>💳 최종 감사 보고서 발급 및 구매</h1>
      
      {/* 🔴 Loss Scorecard 위젯 영역 - 상태 변화의 시각적 증거 */}
      <div style={{ border: `2px solid ${lossState.state === 'CRITICAL' ? '#CC3333' : '#ccc'}`, padding: '20px', marginBottom: '30px' }}>
        <h2>📉 예상 손실 점수 (Loss Scorecard)</h2>
        <p>현재 위험 상태: <span style={{ color: lossState.state === 'CRITICAL' ? '#CC3333' : 'orange' }}>{lossState.state}</span></p>
        <div className="loss-counter">
          💰 예상 손실 총액: ${Math.round(lossState.lossTotal)} {/* 카운트업 애니메이션이 적용될 위치 */}
        </div>
      </div>

      {/* 결제 플로우 섹션 */}
      <section>
        <h3>✅ 필수 확인 사항 및 법적 동의 (Disclaimer Gate)</h3>
        <p>구매 전, 본 서비스가 '법률 자문'이 아님을 명확히 이해하고 동의해야 합니다. [근거: 지난 의사결정 로그]</p>
        {/* 실제 Disclaimer Component 위치 */}

        <button 
          onClick={handleCheckoutProcess} 
          style={{ background: lossState.state === 'CRITICAL' ? '#CC3333' : '#007bff', color: 'white', padding: '16px 40px', border: 'none', borderRadius: '12px' }}
        >
          지금, 손실을 막기 위해 보고서 구매하기
        </button>

        <p style={{ marginTop: '20px' }}>*(테스트용) <button onClick={simulateLossIncrease}>손실 점수 강제 증가 시뮬레이션</button></p>
      </section>
    </div>
  );
};

export default CheckoutPage;