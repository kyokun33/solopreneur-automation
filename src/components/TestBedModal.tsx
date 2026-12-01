import React, { useState, useCallback } from 'react';
import styles from './TestBedModal.module.css'; // CSS 파일은 별도 처리

// 🚨 타입 정의: 모든 상태와 API 스펙을 명확히 해야 합니다. [근거: 코딩 원칙]
interface FormData {
  isLegalConsentGiven: boolean;
  transactionUUID: string;
}

// --- Mock Backend API Simulation (가장 중요한 부분) ---
/**
 * @description 실제 백엔드 API를 모방합니다. UUID 유효성 검증 및 법적 동의 강제 로직을 포함합니다.
 * @param data - 전송할 폼 데이터
 * @returns Promise<boolean> - 성공 여부 (true: Success, false: Failure)
 */
const mockApiCall = async (data: FormData): Promise<{ success: boolean; message: string }> => {
  console.log("--- [API CALL] 요청 전송 시작 ---");

  // 1. 법적 동의 검증 (Legal Gate Check) - 가장 먼저 실패시켜야 함
  if (!data.isLegalConsentGiven) {
    await new Promise(resolve => setTimeout(resolve, 500)); // API 지연 모방
    console.warn("🚨 [API FAIL] Legal Consent Missing: 법적 동의가 누락되어 트랜잭션을 거부합니다.");
    return { success: false, message: "❌ 거래를 진행하려면 '법적 고지 및 동의'에 체크해야 합니다." };
  }

  // 2. UUID 유효성 검증 (Traceability Check) - 핵심 KPI
  if (!data.transactionUUID || data.transactionUUID.length < 30) {
    await new Promise(resolve => setTimeout(resolve, 500));
    console.error("🚨 [API FAIL] Invalid UUID: 유효하지 않은 트랜잭션 ID입니다.");
    return { success: false, message: "⚠️ 추적 불가능한 거래입니다. 고유한 트랜잭션 ID를 다시 확인해주세요." };
  }

  // 3. 성공 케이스 (Happy Path) - 모든 조건 통과 시뮬레이션
  await new Promise(resolve => setTimeout(resolve, 800)); // 실제 API 지연 시간 모방
  console.log(`✅ [API SUCCESS] UUID ${data.transactionUUID}를 기반으로 법적 동의 완료 및 트랜잭션 처리 성공.`);
  return { success: true, message: "🎉 모든 검증이 완료되었으며, $49 Mini-Diagnostic Report$ 구매가 성공적으로 확정되었습니다." };
};

// --------------------------------------------------------

const TestBedModal: React.FC = () => {
  const [formData, setFormData] = useState<FormData>({
    isLegalConsentGiven: false,
    transactionUUID: '',
  });
  const [submissionStatus, setSubmissionStatus] = useState<{ success: boolean; message: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // 🚨 핸들러 로직: 코드가 길어지는 것을 막기 위해 useCallback으로 최적화
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  // 🚨 핵심 제출 로직: 이 함수가 모든 예외 처리의 중심입니다.
  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    setIsLoading(true);
    setSubmissionStatus(null); // 이전 상태 초기화

    try {
      // 🚀 API 호출 시뮬레이션 및 결과 수신
      const result = await mockApiCall(formData);

      // 📊 UI 업데이트
      if (result.success) {
        setSubmissionStatus({ success: true, message: result.message });
        console.log("✅ 최종 성공 로직 실행.");
      } else {
        setSubmissionStatus({ success: false, message: `❌ 실패 사유: ${result.message}` });
        console.error(`🚨 최종 실패 처리됨. 원인: ${result.message}`);
      }

    } catch (error) {
      // 🌐 네트워크 오류 등 치명적 오류 처리
      setSubmissionStatus({ success: false, message: "🚨 치명적인 시스템 오류가 발생했습니다. 잠시 후 다시 시도해주세요." });
      console.error("Unhandled exception during submission:", error);
    } finally {
      setIsLoading(false);
    }
  }, [formData]);

  // 🎨 렌더링 구조 (Modal Overlay를 가정)
  return (
    <div className={styles.modalOverlayContainer}>
      <form onSubmit={handleSubmit} className={styles.modalForm}>
        <h2>💰 Mini-Diagnostic Report 구매 검증</h2>
        <p>현재 트랜잭션의 법적 리스크와 추적 가능성을 확인해주세요.</p>

        {/* 1. UUID 입력 필드 (Input) */}
        <div className={styles.formGroup}>
          <label htmlFor="transactionUUID">트랜잭션 고유 ID (UUID)</label>
          <input
            id="transactionUUID"
            name="transactionUUID"
            type="text"
            onChange={handleChange}
            value={formData.transactionUUID}
            placeholder="예: 123e4567-e89b-12d3-a456-426614174000 (최소 30자)"
            className={styles.inputField}
          />
        </div>

        {/* 2. 법적 동의 체크박스 (Legal Gate) - 필수 요소 */}
        <div className={styles.formGroup}>
          <input
            id="legalConsent"
            name="isLegalConsentGiven"
            type="checkbox"
            checked={formData.isLegalConsentGiven}
            onChange={handleChange}
            className={styles.checkbox}
          />
          <label htmlFor="legalConsent" className={styles.labelText}>
            저는 고고플랙스의 서비스 이용약관 및 <span style={{ color: '#CC3333' }}>법적 리스크 경감 책임 범위</span>를 명확히 인지하고, 본 진단 보고서 구매에 동의합니다. (필수)
          </label>
        </div>

        {/* 3. 제출 버튼 */}
        <button type="submit" className={styles.submitButton} disabled={isLoading}>
          {isLoading ? '검증 중...' : '✅ 최종 검증 및 보고서 구매 진행'}
        </button>

        {/* 4. 상태 메시지 출력 영역 (Feedback) */}
        {submissionStatus && (
          <div className={`status-message ${submissionStatus.success ? styles.success : styles.failure}`}>
            <strong>결과:</strong> {submissionStatus.message}
          </div>
        )}

        {/* 5. 디버깅 주석 (개발자용) */}
        <p style={{ fontSize: '0.8em', marginTop: '20px' }} className={styles.devNote}>
            [DEV NOTE] 이 컴포넌트는 다음 두 가지 핵심 시나리오를 검증합니다:<br/>
            1. `isLegalConsentGiven` = false & Submit -> (API 403 Mock) 실패 처리.<br/>
            2. `transactionUUID` = 'invalid' & Legal Consent = true -> (API Fail Loop Mock) UUID 오류 메시지 출력.<br/>
            3. All OK & Submit -> (API Success Mock) 성공 및 CTA 발동.
        </p>
      </form>
    </div>
  );
};

export default TestBedModal;