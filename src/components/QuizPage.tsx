import React, { useState } from 'react';
import './QuizPage.css'; // 스타일 분리 (CSS는 나중에 추가 예정)
// apiService에서 정의할 추적 로직을 가져옵니다.
import { logFunnelEvent } from '../services/apiService';

// 퀴즈 단계 정의
interface QuizStep {
  id: number;
  question: string;
  options: string[];
}

const quizSteps: QuizStep[] = [
  { id: 1, question: "AI 법적 리스크가 무엇을 의미하나요?", options: ["A. AI 기술의 발전 속도", "B. 사용자의 저작권 침해 가능성", "C. 시장 경쟁 상황"] },
  { id: 2, question: "최신 AI 모델 사용 시 가장 주의해야 할 것은?", options: ["A. API 호출 비용 증가", "B. 학습 데이터 출처의 법적 문제", "C. 사용자 인터페이스의 복잡성"] },
  { id: 3, question: "법적 리스크를 최소화하기 위한 최우선 조치는?", options: ["A. 전문가 컨설팅 의뢰", "B. Disclaimer 게이트 통과", "C. 자체 보안 시스템 구축"] },
];

const QuizPage: React.FC = () => {
  // 현재 단계와 결과를 저장합니다.
  const [currentStep, setCurrentStep] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  // ------------------- 추적 로직 (핵심) -------------------
  const handleStartQuiz = async () => {
    setIsLoading(true);
    console.log("✅ Funnel Tracking: Quiz Started");
    await logFunnelEvent('quiz_start', { source: 'landing_page' });
    setIsLoading(false);
  };

  // 다음 단계로 이동 시 실행됩니다.
  const handleAnswerSelect = async (selectedOption: string) => {
    if (!userAnswers[currentStep]) return; // 이미 답을 선택했으면 무시
    setUserAnswers({ ...userAnswers, [currentStep]: selectedOption });
    
    // 단계별 진척 추적 (핵심)
    await logFunnelEvent('quiz_step_complete', { 
      step: currentStep + 1, 
      answer: selectedOption 
    });

    if (currentStep < quizSteps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      // 마지막 단계에서는 제출 버튼을 활성화합니다.
    }
  };

  // 최종 결과 제출 시 실행됩니다.
  const handleSubmit = async () => {
    setIsLoading(true);
    console.log("✅ Funnel Tracking: Quiz Submitted");
    await logFunnelEvent('quiz_submitted', { 
        score: Object.keys(userAnswers).length, 
        details: userAnswers 
    });

    // API 호출 성공 시 (Mock) 다음 단계로 리다이렉트하는 로직을 여기에 구현합니다.
    alert("✅ 테스트 통과! 법적 검토가 필요해 보입니다. 아래 버튼을 눌러 컨설팅을 받으세요.");
    setIsLoading(false);
  };

  // ------------------- 렌더링 로직 -------------------
  const currentQuestion = quizSteps[currentStep];
  if (!currentQuestion) return null;

  return (
    <div className="quiz-container">
      <h1>AI 법적 리스크 점검 퀴즈</h1>
      <p className="sub-text">총 {quizSteps.length}단계 중, {currentStep + 1}번째 문제입니다.</p>

      <div className="question-card">
        <h2>{currentQuestion.question}</h2>
        <ul className="options-list">
          {currentQuestion.options.map((option, index) => (
            <li key={index} onClick={() => handleAnswerSelect(option)} 
                className={`option-item ${userAnswers[currentStep] === option ? 'selected' : ''}`}
            >
              {option}
            </li>
          ))}
        </ul>
      </div>

      {/* 다음/제출 버튼 로직 */}
      <div className="quiz-actions">
        <button 
          onClick={handleSubmit} 
          disabled={isLoading || currentStep !== quizSteps.length - 1}
          className={`action-btn ${currentStep === quizSteps.length - 1 ? 'submit' : ''}`}
        >
          {isLoading ? '처리 중...' : (currentStep === quizSteps.length - 1 ? '최종 리스크 점검 제출하기' : '다음 단계로 진행')}
        </button>
      </div>
    </div>
  );
};

export default QuizPage;