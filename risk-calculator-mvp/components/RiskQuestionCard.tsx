import React from 'react';
import { Question } from '@/lib/types';

interface RiskQuestionCardProps {
  question: Question;
  onAnswerChange: (id: string, isRisky: boolean) => void;
  isRisky: boolean; // 현재 상태 값
}

const RiskQuestionCard: React.FC<RiskQuestionCardProps> = ({ question, onAnswerChange, isRisky }) => {
  // 🚨 근거: Designer가 정의한 Apple-style Minimalist UI/UX를 따릅니다.
  const cardClasses = `p-6 mb-6 bg-[#F5F5F7] border border-gray-200 rounded-xl shadow-sm transition duration-300 ${isRisky ? 'border-red-400 ring-2 ring-red-100' : ''}`;

  return (
    <div className={cardClasses}>
      <h3 className="text-lg font-semibold text-[#1D1D1F] mb-2">{question.title}</h3>
      <p className="text-sm text-gray-600 mb-4 italic">"{question.description}"</p>

      {/* 스위치/토글 구조를 사용하여 입력값을 받음 */}
      <div className="flex items-center justify-between pt-2 border-t border-dashed mt-3">
        <span className={`text-sm font-medium ${isRisky ? 'text-[#CC3333]' : 'text-gray-700'}`}>
          🚨 이 리스크에 해당합니다. (점수 반영)
        </span>
        <button
          onClick={() => onAnswerChange(question.id, !isRisky)} // 토글 로직 구현
          className={`px-4 py-2 rounded-full font-medium transition duration-150 ${
            isRisky 
              ? 'bg-[#CC3333] text-white hover:bg-[#A32E2E]' 
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          {isRisky ? '아닙니다. (위험도 낮음)' : '⚠️ 네, 해당됩니다.'}
        </button>
      </div>
    </div>
  );
};

export default RiskQuestionCard;