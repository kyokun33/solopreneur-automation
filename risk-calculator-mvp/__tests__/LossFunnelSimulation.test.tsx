import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import LossFunnelSimulation from '../components/LossFunnelSimulation';
import * as ScoringModule from '../lib/scoring'; // Mocking the scoring logic

// ====================================================
// 🧪 MOCKING SETUP: 실제 API 및 로직 의존성을 분리하여 테스트합니다.
// ====================================================

// 1. 프로세스 답변 함수를 모킹하여, 테스트 시나리오에 따른 점수 변화를 강제합니다.
jest.mock('../lib/scoring', () => ({
  processAnswer: jest.fn(),
  calculateInitialScore: jest.fn(() => 75), // 초기 점수는 무조건 75점으로 고정 가정
}));

// 2. 시간을 제어하여 테스트 시나리오에 맞는 타이밍을 강제합니다. (Jest Fake Timers 사용)
jest.useFakeTimers();

describe('LossFunnelSimulation E2E Test Suite', () => {
  const initialProps = { initialState: { funnelStageName: "진단 시작", isComplete: false, currentQuestion: "가장 최근에 법률 관련 뉴스를 확인한 시점은 언제인가요?" } };

  // 테스트 전후 리셋 (롤백 방지)
  beforeEach(() => {
    jest.clearAllMocks();
    // 기본적으로 ScoringModule의 processAnswer를 mock 합니다.
    ScoringModule.processAnswer.mockImplementation((prevState, answer) => {
      if (answer.questionId === 'test_error') {
        throw new Error("Simulated API Failure: Invalid Input");
      }
      // 일반적인 성공 케이스: 점수가 약간 낮아짐
      return Math.max(50, 75 - Math.floor(Math.random() * 10));
    });
  });

  afterEach(() => {
    jest.clearAllTimers();
  });


  // ====================================================
  // 🟢 TEST SCENARIO 1: 기본 Funnel 진행 및 점수 추적 (Basic Flow Test)
  // ====================================================
  test('should correctly advance through funnel stages and track score', async () => {
    render(<LossFunnelSimulation {...initialProps} />);

    // 초기 상태 확인
    expect(screen.getByText(/현재 리스크 점수: 75/i)).toBeInTheDocument();

    // 1차 질문 답변 (점수 하락 예상)
    fireEvent.click(screen.getByRole('button', { name: /내 잠재적 손실 비용 계산하기 \(다음 단계 진행\)/i }));
    await waitFor(() => expect(ScoringModule.processAnswer).toHaveBeenCalled());

    // 점수가 갱신되었는지 확인 (mocked score로 검증)
    expect(screen.getByText(/현재 리스크 점수: \d+/i)).toBeInTheDocument();
  });


  // ====================================================
  // 🔴 TEST SCENARIO 2: 클라이맥스 트리거 및 심리적 충격 최대화 (Critical Path Test)
  // ====================================================
  test('should trigger Deep Warning Red, Glitch Effect, and Climax Copy at the critical time', async () => {
    render(<LossFunnelSimulation {...initialProps} />);

    // 1. 시간을 임계점 근처까지 전진 (3:00초)
    jest.advanceTimersByTime(3 * 60 * 1000);
    await waitFor(() => expect(screen.getByText(/현재 리스크 점수: \d+/i)).toBeInTheDocument());

    // 현재는 Deep Warning Red가 아니어야 함 (임계점 미달)
    expect(screen.queryByText(/bg-[#CC3333]/i)).not.toBeInTheDocument(); 

    // 2. 시간을 임계점 이상으로 전진 및 점수 급락 유도 (3:15초, Score < 50)
    jest.advanceTimersByTime((4 * 60 - (3 * 60 + 15)) * 1000); // 남은 시간 진행
    await waitFor(() => expect(screen.getByText(/현재 리스크 점수: \d+/i)).toBeInTheDocument());

    // Deep Warning Red와 Glitch Effect가 동시에 활성화되는지 검증 (CSS 클래스 기반)
    const gaugeWidget = screen.querySelector('.animate-glitch'); 
    expect(gaugeWidget).not.toBeNull(); // Glitch 애니메이션이 적용된 요소가 존재해야 함

    // 클라이맥스 카피 확인: "무지함으로 인한 손실" 공포 수치화
    const climaxCopy = screen.getByText(/경고: 당신은 지금 '사소한 오해'의 단계에 머물러 있습니다/i); 
    expect(climaxCopy).toBeInTheDocument();
  });


  // ====================================================
  // ⚫ TEST SCENARIO 3: 상태 전이 실패 시나리오 및 롤백 검증 (Integrity Test)
  // ====================================================
  test('should guarantee data integrity by rolling back score upon API/Funnel failure', async () => {
    const initialScoreMock = 75;
    ScoringModule.processAnswer.mockImplementationOnce(() => initialScoreMock); // 초기 성공 점수 설정

    render(<LossFunnelSimulation {...initialProps} />);
    await waitFor(() => expect(screen.getByText(/현재 리스크 점수: 75/i)).toBeInTheDocument());


    // 1. 정상 진행 (롤백 전 기준점 확보)
    fireEvent.click(screen.getByRole('button', { name: /내 잠재적 손실 비용 계산하기 \(다음 단계 진행\)/i }));

    // 2. 실패 시나리오 강제 유도 (Mocking Failure)
    ScoringModule.processAnswer.mockImplementationOnce(() => { throw new Error("Simulated API Failure"); });
    const answerInput = screen.getByRole('button', { name: /답변 제출/i }).closest('div'); // 가정한 답변 버튼 영역

    // 실패 트리거
    fireEvent.click(answerInput); 

    // 시스템 에러 경고창이 뜨는지 확인하고, 점수가 이전 값(75)을 유지하는지 검증해야 함.
    await waitFor(() => {
        expect(screen.getByText(/시스템 처리 오류! 답변이 Funnel 로직과 충돌했습니다/i)).toBeInTheDocument();
    });

    // 롤백 성공 확인: 점수 게이지가 초기값으로 돌아왔는지 (또는 에러 발생 전의 마지막 안전 값 유지)
    expect(screen.getByText(/현재 리스크 점수: 75/i)).toBeInTheDocument(); // 이 부분이 핵심입니다.
  });

});