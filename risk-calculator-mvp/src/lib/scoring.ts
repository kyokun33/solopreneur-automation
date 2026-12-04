import { Question, UserAnswer } from './types';

// 🚨 근거: Designer의 UI 키트와 Writer의 카피라이팅을 기반으로 가중치를 부여했습니다.
const RISK_QUESTIONS: Question[] = [
  {
    id: 'ai_data',
    title: "업무 자료를 AI에 입력한 적이 있습니까?", // Writer copy 활용
    description: "AI 사용 시, 결과물의 저작권 및 기밀 정보 유출 책임 소재가 불분명할 수 있습니다. 이 리스크를 간과하고 계시진 않나요?",
    weight: 3.5, // 중간 가중치
  },
  {
    id: 'oral_agreement',
    title: "구두 합의로 중요한 약속을 했습니까?", // Writer copy 활용
    description: "법적 증거력이 부족한 구두 합의는 분쟁 발생 시 가장 취약합니다. 서면화가 필수입니다.",
    weight: 5.0, // 높은 가중치 (핵심 리스크)
  },
  {
    id: 'data_liability',
    title: "데이터 무한 책임(Unlimited Liability)에 노출된 서비스는 무엇입니까?", // Writer copy 활용
    description: "단순 정보 유출을 넘어, 법적 페널티가 따를 수 있는 데이터 흐름을 점검했습니까?",
    weight: 6.0, // 가장 높은 가중치 (Funnel 목표 지점)
  },
];

/**
 * @description 사용자의 답변(UserAnswer)과 정의된 질문 목록을 기반으로 리스크 점수를 계산합니다.
 * @param answers 사용자 입력값 객체
 * @returns 계산된 총 리스크 점수 (float)
 */
export const calculateRiskScore = (answers: Record<string, boolean | number>): number => {
  let totalScore = 0;

  // 순수 함수(Pure Function)로 설계하여 재현성과 원자성을 보장합니다.
  RISK_QUESTIONS.forEach((q) => {
    const userAnswer = answers[q.id];
    if (userAnswer === true || (typeof userAnswer === 'number' && userAnswer > 0)) {
      // 답변이 '위험함(True)'으로 판단되면, 가중치를 더합니다.
      totalScore += q.weight;
    }
  });

  return Math.min(Math.max(totalScore, 0), 15); // 점수 범위 제한 (0 ~ 15점)
};

export const getQuestions = (): Question[] => {
    return RISK_QUESTIONS;
}