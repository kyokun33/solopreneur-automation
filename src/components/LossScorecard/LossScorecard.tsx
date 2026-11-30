/**
 * @description Loss Scorecard MVP 컴포넌트 (React/TSX)
 * FunnelGateway V3.0 Spec을 기반으로 구현되었습니다.
 */
import React, { useState } from 'react';
import { useLossCalculator } from './useLossCalculator';

// 🚨 법적 리스크 경고 토큰 정의
const LOSS_ACCENT = '#CC3333';

export const LossScorecard: React.FC = () => {
    // 초기 로직 상태값 설정
    const initialData = { totalRiskAmount: 0, accumulatedTimeHours: 0 };
    const { data, handleUserInput, resetCalculator } = useLossCalculator(initialData);

    const [inputState, setInputState] = useState<'데이터 미확인' | '위험 노출' | null>(null);

    // 사용자 입력 시뮬레이션 핸들러
    const handleSimulateLoss = (type: '데이터 미확인' | '위험 노출') => {
        setInputState(type === inputState ? null : type); // 토글 기능 구현
        handleUserInput(type);
    };

    return (
        <div className="loss-scorecard-container" style={{ 
            border: `2px solid ${LOSS_ACCENT}`, 
            padding: '30px', 
            borderRadius: '16px', 
            backgroundColor: '#FFFBEB' // 미세하게 경고색을 가미한 배경
        }}>
            <h2 style={{ color: LOSS_ACCENT, marginBottom: '20px' }}>⚠️ 당신의 현재 법적 리스크 점수</h2>
            
            {/* 1. 핵심 손실 카운터 위젯 (Loss Counter Widget) */}
            <div className="loss-widget" style={{ textAlign: 'center', padding: '20px', borderBottom: `1px solid ${LOSS_ACCENT}`, marginBottom: '30px' }}>
                <h3 style={{ fontSize: '1.2rem', color: '#555' }}>총 누적 예상 비용</h3>
                {/* 금액 표시 - Loss Accent 적용 */}
                <div style={{ fontSize: '3.5rem', fontWeight: '700', color: LOSS_ACCENT, transition: 'color 0.3s' }}>
                    ${data.totalRiskAmount.toLocaleString()}
                </div>

                <h3 style={{ fontSize: '1.2rem', color: '#555', marginTop: '10px' }}>누적 시간 손실 (추정)</h3>
                 {/* 시간 표시 - Loss Accent 적용 */}
                <div style={{ fontSize: '2.5rem', fontWeight: '700', color: LOSS_ACCENT, transition: 'color 0.3s' }}>
                    {data.accumulatedTimeHours} hrs
                </div>
            </div>

            {/* 2. 시뮬레이션 컨트롤 (User Interaction Point) */}
            <div className="simulation-controls" style={{ display: 'flex', gap: '15px', justifyContent: 'space-around', marginBottom: '40px' }}>
                <button 
                    onClick={() => handleSimulateLoss('데이터 미확인')}
                    style={buttonStyle(inputState === '데이터 미확인')}
                    aria-label="데이터 미확인 시뮬레이션"
                >
                    데이터 미확인 (Low Risk)
                </button>
                <button 
                    onClick={() => handleSimulateLoss('위험 노출')}
                    style={buttonStyle(inputState === '위험 노출')}
                    aria-label="위험 노출 시뮬레이션"
                >
                    🚨 위험 노출 (High Risk)
                </button>
            </div>

            {/* 3. CTA 영역 */}
            <div style={{ textAlign: 'center' }}>
                 <button 
                    onClick={resetCalculator}
                    style={{ background: '#ddd', color: '#555', padding: '10px 20px', borderRadius: '8px', border: 'none', cursor: 'pointer' }}
                >
                    ⚠️ 시뮬레이션 초기화
                </button>
            </div>

            <style jsx global>{`
                .loss-scorecard-container {
                    font-family: Inter, Pretendard, sans-serif;
                }
                .simulation-controls button {
                    padding: 12px 25px;
                    border-radius: 12px; /* Squircles 적용 */
                    font-weight: 600;
                    cursor: pointer;
                    transition: background-color 0.3s, transform 0.1s;
                    min-width: 200px;
                }
            `}</style>
        </div>
    );
};

// 동적 스타일링 함수 (버튼 활성화/비활성화)
const buttonStyle = (isActive: boolean) => ({
    backgroundColor: isActive ? 'rgba(204, 51, 51, 0.1)' : '#E0F7FA', // Active background slightly red tint
    color: isActive ? 'inherit' : '#333',
    border: `1px solid ${isActive ? '#CC3333' : '#B2EBF2'}`,
});