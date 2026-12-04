import React, { useState, useEffect, useCallback } from 'react';
import RiskQuestionCard from './RiskQuestionCard'; // 가정한 컴포넌트 경로
import RiskGaugeWidget from './RiskGaugeWidget'; // 가정한 컴포넌트 경로
import { calculateInitialScore, processAnswer } from '../lib/scoring';
import { FunnelState, UserInput } from '../lib/types';

// --- Mocking Constants for Simulation ---
const CRITICAL_THRESHOLD = 20; // Deep Warning Red 발동 임계점 (가정)
const CLIMAX_START_TIME = 3 * 60 + 15; // 3분 15초 (타임코드 기반)

interface LossFunnelSimulationProps {
  initialState: FunnelState;
}

/**
 * @description 사용자의 리스크 인지 여정을 시뮬레이션하는 메인 컨테이너.
 * 시간 경과 및 사용자 입력에 따른 상태 변화, 애니메이션 트리거를 관리합니다.
 */
const LossFunnelSimulation: React.FC<LossFunnelSimulationProps> = ({ initialState }) => {
  // [State Management] 현재 Funnel의 상태와 누적 리스크 점수 관리
  const [state, setState] = useState<FunnelState>(initialState);
  const [currentScore, setCurrentScore] = useState(calculateInitialScore());
  const [timeElapsed, setTimeElapsed] = useState(0);

  // 🕒 시간 경과 시뮬레이션 및 상태 변화 로직 (가장 중요!)
  useEffect(() => {
    if (state.isComplete) return;

    // 1초마다 타이머 업데이트
    const timer = setInterval(() => {
      setTimeElapsed(prevTime => prevTime + 1);
      
      // Funnel 단계별 자동 점수 하락/상승 시뮬레이션 로직
      let newScore = currentScore;
      if (timeElapsed > 0 && timeElapsed < CLIMAX_START_TIME) {
          // 초기 불안감 조성: 시간 경과에 따라 리스크가 미묘하게 누적됨
          newScore = Math.max(currentScore - Math.floor((timeElapsed / 10) % 5), CRITICAL_THRESHOLD + 20);
      } else if (timeElapsed >= CLIMAX_START_TIME && timeElapsed < 4 * 60) {
          // 클라이맥스 구간: '사소한 오해'가 법적 리스크로 급락하는 시뮬레이션
          newScore = Math.max(currentScore - Math.floor((timeElapsed / 5) % 10), CRITICAL_THRESHOLD);
      } else {
          // 이후 안정화 (혹은 최종 CTA 유도)
          newScore = currentScore;
      }

      setCurrentScore(newScore);

    }, 1000); // 테스트 환경에서 빠르게 동작하도록 간격 조정 필요할 수 있음

    return () => clearInterval(timer);
  }, [state.isComplete, currentScore]);


  // ✅ 사용자 답변 처리 및 상태 전이 로직 (핵심: 원자성/롤백 보장)
  const handleAnswer = useCallback((answer: UserInput) => {
    if (!answer || state.isComplete) return;

    setState(prevState => {
      // 1. 현재 점수를 저장하여 롤백 지점을 확보합니다. (원자성 확보의 핵심)
      const previousScore = currentScore; 
      
      try {
        // 2. 답변을 기반으로 새로운 리스크 점수 계산
        const newScore = processAnswer(prevState, answer);

        // 3. 점수가 급격히 하락하는지 체크 (클라이맥스 감지)
        let isClimaxTriggered = false;
        if (Math.abs(newScore - previousScore) / Math.max(previousScore, 1) > 0.4 && timeElapsed >= CLIMAX_START_TIME) {
             isClimaxTriggered = true;
        }

        // 4. 새로운 상태 업데이트 및 점수 반영 (Success State Transition)
        return {
          ...prevState,
          score: newScore,
          lastAnswer: answer,
          isComplete: isClimaxTriggered ? false : Math.random() > 0.95, // 시뮬레이션 완료 조건
        };

      } catch (error) {
        console.error("Funnel State Transition Error:", error);
        // ❌ 에러 발생 시: 이전 점수로 강제 롤백하고 사용자에게 오류 메시지 제공
        alert('시스템 처리 오류! 답변이 Funnel 로직과 충돌했습니다. 리스크 점수는 이전 값으로 유지됩니다.');
        return { ...state, hasError: true }; // 오류 상태 플래그 설정
      }

    });
  }, [state, currentScore, timeElapsed]);


  // 🔴 클라이맥스/위험 감지 시 표시할 카피 및 애니메이션 여부 결정
  const isDeepWarningActive = currentScore <= CRITICAL_THRESHOLD;
  const showGlitchEffect = isDeepWarningActive && timeElapsed >= CLIMAX_START_TIME;

  return (
    <div className={`p-8 max-w-4xl mx-auto ${isDeepWarningActive ? 'bg-[#CC3333]/95 text-white' : 'bg-gray-50'} shadow-2xl`}>
      <h1 className="text-3xl font-bold mb-6">🚨 당신의 잠재적 법적/재정적 리스크 점수 확인</h1>
      
      {/* 1. 핵심 위젯: 실시간 변화를 보여주는 게이지 (애니메이션 트리거 지점) */}
      <div className="mb-8 p-6 bg-white rounded-xl shadow-inner border border-red-200">
        <h2 className="text-xl font-semibold mb-4 text-[#CC3333]">🔥 현재 리스크 점수: {currentScore}</h2>
        {/* Glitch/Jitter 효과를 조건부로 적용하여 심리적 충격 극대화 */}
        <div className={`transition-all duration-100 ${showGlitchEffect ? 'animate-glitch' : ''}`}>
            <RiskGaugeWidget score={currentScore} /> {/* Score 값에 따라 색상/애니메이션 변화 예상 */}
        </div>
      </div>

      {/* 2. Funnel 단계별 질문 및 답변 입력 (상태 전이의 시작점) */}
      <div className="mb-10">
        <h3 className={`text-2xl font-bold mb-4 ${isDeepWarningActive ? 'text-white' : 'text-[#CC3333]'}`}>
            {state.funnelStageName || "진단 시작"}
        </h3>
        <RiskQuestionCard 
          question={state.currentQuestion} 
          onSubmit={handleAnswer} 
          disabled={!!state.hasError}
        />
      </div>

      {/* 3. 클라이맥스 카피 및 CTA (정보 제공 -> 공황 유도) */}
      <div className={`p-6 rounded-lg ${isDeepWarningActive ? 'bg-[#CC3333]/80' : 'bg-gray-100'} transition-all duration-500`}>
        {/* 클라이맥스 시간대에 맞춰 카피가 강하게 변화하는 로직 구현 */}
        <p className="text-lg mb-4 font-medium text-center">
            {(timeElapsed >= CLIMAX_START_TIME && currentScore < 50) ? (
                "⚠️ 경고: 당신은 지금 '사소한 오해'의 단계에 머물러 있습니다. 이 무지함이 법적 책임으로 변하는 순간, 손실액은 기하급수적으로 증가합니다." // Climax Copy
            ) : (
                 state.funnelStageName || "여기에 진단 과정 중인 설명 텍스트가 들어갑니다."
            )}
        </p>

        <button 
          className={`w-full py-3 text-lg font-bold rounded-xl transition duration-300 ${isDeepWarningActive ? 'bg-red-700 hover:bg-red-800' : 'bg-[#CC3333] hover:bg-red-900'} shadow-lg`}
          onClick={() => console.log("CTA Clicked")} // 실제 구현에서는 다음 Funnel 단계로 이동하거나 결제 플로우 시작
        >
            {state.isComplete ? "진단 완료, 리스크 보고서 받기" : "내 잠재적 손실 비용 계산하기 (다음 단계 진행)"}
        </button>
      </div>

    </div>
  );
};

export default LossFunnelSimulation;