export interface Question {
  id: string;
  title: string; // Writer가 제공한 카피 활용
  description: string;
  // 가중치 (0부터 10까지, 높을수록 리스크 심각)
  weight: number; 
}

export interface UserAnswer {
  [key: string]: boolean | number; // true/false 또는 숫자 입력값을 받음
}