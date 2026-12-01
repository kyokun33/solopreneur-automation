import { render, screen, fireEvent } from '@testing-library/react';
import TestBedModal from '../components/TestBedModal';
// Mocking the API call is crucial for unit testing state transitions
jest.mock('../components/TestBedModal', () => ({
    __esModule: true,
    default: (props) => {
        // 실제 테스트에서는 mockApiCall를 재정의하여 특정 결과를 강제해야 합니다.
        return <div data-testid="mock-component" {...props} />;
    },
}));

describe('TestBedModal Integration Test Suite', () => {
  // 💡 Setup: 초기 상태 검증
  test('✅ Initial Load: 필수 요소(UUID, 법적 동의)가 존재하고 비활성화되어야 한다.', () => {
    render(<TestBedModal />);
    expect(screen.getByLabelText(/트랜잭션 고유 ID/i)).toBeInTheDocument(); // UUID 필드 확인
    expect(screen.getByRole('checkbox', { name: /법적 고지 및 동의/i })).toBeVisible(); // 체크박스 존재 확인
    // 초기 버튼 상태는 비활성화되어야 함 (Empty state)
  });

  // 🧪 Test Case 1: 법적 동의 누락 케이스 (가장 중요한 실패 시나리오)
  test('❌ Scenario 1: Legal Consent 미체크 시, API 호출이 차단되고 명확한 에러 메시지가 표시되어야 한다.', async () => {
    render(<TestBedModal />);
    // UUID는 임의로 채우고, 체크박스는 비활성화 상태 유지
    fireEvent.change(screen.getByLabelText(/트랜잭션 고유 ID/i), { target: { value: 'valid-uuid-for-test' } });
    const submitButton = screen.getByRole('button', { name: /최종 검증 및 보고서 구매 진행/i });

    // 1차 제출 시도 (법적 동의 누락)
    fireEvent.click(submitButton);

    await new Promise(resolve => setTimeout(resolve, 1000)); // API 지연 시간 대기
    const failureMessage = screen.getByText(/❌ 거래를 진행하려면 '법적 고지 및 동의'/i);
    expect(failureMessage).toBeVisible();
  });

  // 🧪 Test Case 2: UUID 유효성 실패 케이스 (추적 불가능)
  test('⚠️ Scenario 2: Legal Consent는 체크했으나, UUID가 잘못되면 트랜잭션이 거부되어야 한다.', async () => {
    render(<TestBedModal />);
    // 법적 동의 체크
    fireEvent.click(screen.getByRole('checkbox', { name: /법적 고지 및 동의/i }));
    // 유효하지 않은 UUID 입력
    fireEvent.change(screen.getByLabelText(/트랜잭션 고유 ID/i), { target: { value: 'short-uuid' } });

    const submitButton = screen.getByRole('button', { name: /최종 검증 및 보고서 구매 진행/i });
    fireEvent.click(submitButton);

    await new Promise(resolve => setTimeout(resolve, 1000));
    const failureMessage = screen.getByText(/⚠️ 추적 불가능한 거래입니다\. 고유한 트랜잭션 ID를 다시 확인해주세요\./i);
    expect(failureMessage).toBeVisible();
  });

  // ✨ Test Case 3: 성공 케이스 (Happy Path)
  test('✅ Scenario 3: 모든 조건 충족 시, API가 성공하고 최종 구매 CTA가 활성화되어야 한다.', async () => {
    render(<TestBedModal />);
    // 법적 동의 체크 및 유효한 UUID 입력
    fireEvent.click(screen.getByRole('checkbox', { name: /법적 고지 및 동의/i }));
    fireEvent.change(screen.getByLabelText(/트랜잭션 고유 ID/i), { target: { value: '123e4567-e89b-12d3-a456-426614174000' } });

    const submitButton = screen.getByRole('button', { name: /최종 검증 및 보고서 구매 진행/i });
    fireEvent.click(submitButton);

    await new Promise(resolve => setTimeout(resolve, 1000));
    const successMessage = screen.getByText(/🎉 모든 검증이 완료되었으며, Mini-Diagnostic Report 구매가 성공적으로 확정되었습니다\./i);
    expect(successMessage).toBeVisible();
  });
});