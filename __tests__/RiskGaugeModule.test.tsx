import { render, screen, fireEvent } from '@testing-library/react';
import RiskGaugeModule from '../components/funnel/RiskGaugeModule/RiskGaugeModule';

// Mock onCriticalTrigger 함수를 사용하여 실제 라우팅을 막고 테스트만 진행합니다.
const mockOnCriticalTrigger = jest.fn();

describe('RiskGaugeModule - Critical State Flow Testing', () => {

  test('1. 초기 상태 (NORMAL) 렌더링 및 기본 로직 검증', () => {
    // 낮은 점수, 정상 리스크 데이터 주입
    const initialData = { lossRatePerHour: 50, accumulatedRiskScore: 200 };
    render(<RiskGaugeModule initialData={initialData} onCriticalTrigger={mockOnCriticalTrigger} />);

    expect(screen.getByText(/리스크 게이지 점검/i)).toBeInTheDocument(); // 정상 제목 확인
    expect(screen.getByText(/\$\d{1,3}(,\d{3})?/)// 초기 손실액 표시 (정확한 금액 패턴 체크)
    ).toBeInTheDocument(); 
    expect(mockOnCriticalTrigger).not.toHaveBeenCalled(); // 트리거되지 않아야 함
  });

  test('2. 경고 상태 (WARNING) 시각화 및 로직 검증', () => {
    // 중간 점수, Warning 리스크 데이터 주입
    const initialData = { lossRatePerHour: 50, accumulatedRiskScore: 400 };
    render(<RiskGaugeModule initialData={initialData} onCriticalTrigger={mockOnCriticalTrigger} />);

    expect(screen.getByText(/위험 경고/i)).toBeInTheDocument(); // Warning 제목 확인
    // 이 단계에서는 CTA가 '즉시 진단'이 아닐 수 있음 (버튼 텍스트 검증)
  });

  test('3. Critical 상태 도달 시 강제 진입 및 애니메이션 트리거 테스트', async () => {
    // 임계점 초과 점수 주입 - 이로 인해 컴포넌트 내부에서 State가 Critical로 변경되어야 함
    const initialData = { lossRatePerHour: 50, accumulatedRiskScore: 750 }; // 500을 넘는 값
    
    // 초기 렌더링 후 잠시 대기하여 useEffect가 state 변화를 일으킬 시간을 줌 (실제 비동기 환경 시뮬레이션)
    const { rerender } = render(<RiskGaugeModule initialData={initialData} onCriticalTrigger={mockOnCriticalTrigger} />);

    // State 변화 및 로직 실행 후, Critical 상태의 UI가 반영되었는지 확인해야 함.
    // (주의: useEffect는 마운트 직후에 실행되므로, 테스트 환경에서는 충분한 시간을 주거나 state를 강제 업데이트하는 패턴이 필요할 수 있습니다.)
    
    await new Promise(resolve => setTimeout(resolve, 50)); // 간단한 비동기 대기

    // Critical 제목과 Red CTA 버튼을 확인합니다.
    expect(screen.getByText(/🚨 리스크 경고! \(CRITICAL\)/i)).toBeInTheDocument(); 
    const criticalCtaButton = screen.getByRole('button', { name: /즉시 리스크 점수 진단 받기 \(필수\)/i });
    expect(criticalCtaButton).toBeVisible();

    // 버튼 클릭 시, 반드시 onCriticalTrigger가 호출되어야 합니다.
    fireEvent.click(criticalCtaButton); 
    expect(mockOnCriticalTrigger).toHaveBeenCalledTimes(1); // 트리거 성공 확인
  });
});