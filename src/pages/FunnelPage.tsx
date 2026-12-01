import React, { useState, useEffect } from 'react';
import styled, { keyframes } from 'styled-components';
import DisclaimerModal from '../components/DisclaimerModal'; 
import LossCounter from '../components/LossCounter';

// --- Animation Definitions (공통) ---
const flicker = keyframes`
  from { opacity: 0.8; }
  to { opacity: 1; }
`;

const PageContainer = styled.div`
    min-height: 100vh;
    background-color: #0f0f1a; /* 매우 어두운 배경 */
    color: #d4d4d8;
    padding: 20px;
    font-family: 'Inter', sans-serif;

    /* 페이지 전체에 글리치 효과를 적용하여 위기감 극대화 */
    &::before {
        content: '';
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-image: repeating-linear-gradient(
            -90deg,
            rgba(204, 51, 51, 0.05) 0%,
            transparent 1px,
            transparent 3px
        );
        animation: glitch-bg 10s linear infinite; /* 느리고 지속적인 배경 노이즈 */
    }

    @keyframes glitch-bg {
      from { background-position: -200%; }
      to { background-position: 200%; }
    }
`;

const HeroSection = styled.section`
  text-align: center;
  padding: 60px 20px;
  background-color: #141423; /* 섹션 배경 */
  border-bottom: 5px solid ${props => props.$lossColor}; /* 경고 레드로 구분선 강조 */

  h1 {
    font-size: clamp(2.5rem, 6vw, 4rem);
    color: #CC3333; /* 헤드라인은 무조건 경고 레드 */
    margin-bottom: 20px;
    animation: ${flicker} 1s infinite alternate; /* 플리커 효과 적용 */
  }

  p {
    font-size: clamp(1rem, 3vw, 1.5rem);
    max-width: 800px;
    margin: 20px auto;
    color: #b4b4c6;
  }
`;

const LossAlertBar = styled.div`
    background-color: #CC3333; /* 경고 레드 고정 */
    color: white;
    text-align: center;
    padding: 15px 20px;
    font-weight: bold;
    position: sticky; /* 스크롤해도 보이게 강제 지정 (기술적 강제성) */
    top: 0;
    z-index: 900;
    box-shadow: 0 4px 15px rgba(204, 51, 51, 0.6);
`;

const ActionButton = styled.button`
    background-color: #CC3333;
    color: white;
    padding: 18px 40px;
    border: none;
    border-radius: 12px; /* Squircles 적용 */
    cursor: pointer;
    font-size: 1.3rem;
    transition: background-color 0.3s, transform 0.2s;

    &:hover {
        background-color: #b32a2a;
        transform: scale(1.05);
    }
`;


interface FunnelPageProps {}

/**
 * Anti-Loss Funnel 메인 페이지 컴포넌트입니다. 
 * 상태 관리와 플로우 제어의 핵심 역할을 수행합니다.
 */
const FunnelPage: React.FC<FunnelPageProps> = () => {
  // --- STATE MANAGEMENT ---
  const [isDisclaimerOpen, setIsDisclaimerOpen] = useState(false);
  const [hasAcknowledgedRisk, setHasAcknowledgedRisk] = useState(false);

  // LossCounter의 초기값과 로직은 이미 내부에서 처리됩니다.
  const initialLossRatePerHour = 55; // $55/hour 고정값 (Self-RAG)

  // --- HANDLERS ---
  const handleStartProcess = () => {
    // 1. 첫 진입 시 바로 Disclaimer Modal을 열어 강제성을 부여합니다. [근거: 지난 의사결정 로그]
    setIsDisclaimerOpen(true);
  };

  const handleDisclaimerConfirm = () => {
    // 2. 모달에서 '동의' 버튼을 누르면, 리스크 인지 상태를 TRUE로 업데이트합니다.
    setHasAcknowledgedRisk(true);
    setIsDisclaimerOpen(false);
    alert("🚨 법적 고지 동의 완료! 이제 다음 단계로 진행할 수 있습니다."); 
  };

  // --- RENDER LOGIC (플로우 제어) ---
  const isReadyToProceed = hasAcknowledgedRisk;


  return (
    <PageContainer>
      {/* 1. 최상단 경고 바: 항상 존재하며, 법적 책임 고지 역할을 합니다. */}
      <LossAlertBar>
        ⚠️ [필독] 본 Funnel의 결과는 예상 손실액일 뿐이며, 최종적인 재정 및 법률 자문은 반드시 전문가를 통해 확인해야 합니다. (Disclaimer Gate)
      </LossAlertBar>

      {/* 2. 히어로 섹션: 공포감 조성 */}
      <HeroSection $lossColor="#CC3333">
        <h1>당신이 모르는 사이에 발생하는 ${initialLossRatePerHour * 5}의 손실, 지금 확인하세요!</h1>
        <p>
          단순한 정보 검색으로 끝날 수 없습니다. 법적 책임과 정량화된 재정적 손실을 직접 마주해야 합니다. <strong style={{ color: '#CC3333' }}>지금 바로 진단하여 잠재적 위험을 차단하십시오.</strong>
        </p>
        <button onClick={handleStartProcess} disabled={isDisclaimerOpen}>
            {isDisclaimerOpen ? "🚨 법적 고지 대기 중..." : "✅ 손실액 정량화 시작하기 (Free Check)"}
        </button>
      </HeroSection>

      {/* 3. 핵심 콘텐츠: 실시간 카운터 통합 */}
      <main style={{ padding: '50px 20px', textAlign: 'center' }}>
          <h2>🔍 Step 1. 잠재적 손실액 계산 (Loss Scoring)</h2>
          <p>⏱️ 시간의 흐름에 따라 당신이 놓치고 있는 기회비용과 법적 위험 점수가 실시간으로 누적됩니다.</p>
          {/* LossCounter를 통합하여 $lossTotal$을 시각화 */}
          <LossCounter initialLossRatePerHour={initialLossRatePerHour} />

          <div style={{ marginTop: '50px', padding: '30px', border: '1px solid #CC3333', borderRadius: '12px' }}>
              <h3>💡 Funnel의 작동 원리 (Mechanism)</h3>
              <p>이 과정은 단순한 카운터가 아닙니다. 저희 시스템은 당신의 **현재 지식 격차(Knowledge Gap)**를 파악하고, 그것을 돈($lossTotal$)으로 환산하는 공포 기반의 게이트입니다.</p>
          </div>
      </main>

      {/* 4. CTA 및 최종 강제 게이트 */}
      <section style={{ padding: '50px 20px', textAlign: 'center' }}>
        <h2>🔒 Step 2. 다음 단계로 넘어가기 전에...</h2>
        <p>당신의 손실액이 계속 증가하고 있습니다. 이 잠재적 위험을 해결할 수 있는 솔루션을 확인하려면, 반드시 아래의 법률 고지 및 책임 동의 절차를 거쳐야 합니다.</p>

        {/* 로직 강제 구현: hasAcknowledgedRisk가 FALSE일 경우, 어떤 버튼도 클릭 불가능하게 만듭니다. */}
        <button 
            onClick={() => { /* 다음 단계로 이동하는 시뮬레이션 함수 */ }} 
            disabled={!isReadyToProceed}
            style={{ opacity: isReadyToProceed ? 1 : 0.5, pointerEvents: isReadyToProceed ? 'auto' : 'none', transition: 'opacity 0.3s' }}
        >
            {isReadyToProceed ? "🚀 최종 해결책 보기 (Anti-Loss Solution Access)" : "??? 법적 동의가 필요합니다. 모달을 확인하세요."}
        </button>
      </section>

      {/* 5. Disclaimer Modal (최종적으로 상태에 의해 제어됨) */}
      <DisclaimerModal 
          isOpen={isDisclaimerOpen} 
          onConfirm={handleDisclaimerConfirm} 
      />

    </PageContainer>
  );
};

export default FunnelPage;