import React, { useState, useEffect } from 'react';
import './QuickCheckWidget.css';

// 가짜 API 호출 함수: 실제 개발 환경에서 사용될 시나리오를 반영합니다.
const simulateApiCall = (state) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            if (state === 'error') {
                // 실패 시나리오 발생: 법적 리스크 메시지 포함
                resolve({ success: false, code: 403, message: "접근 권한 부족. 귀하의 활동 기록에 누락된 책임 소재가 발견되었습니다.", legalRiskMessage: "미확인 데이터로 인한 잠재적 손실액이 존재합니다." });
            } else if (state === 'loading') {
                resolve({ success: true, data: null, loading: true }); // 로딩 상태 시뮬레이션
            } else {
                // 성공 시나리오 (최소한의 데이터만 보여주어 다음 단계로 유도)
                resolve({ success: true, data: { score: Math.floor(Math.random() * 100), status: '정상', breakdown: '시간 손실분: $X, 리스크 비용: $Y' } });
            }
        }, 1500); // API 지연 시간 시뮬레이션
    });
};

const QuickCheckWidget = ({ initialState = 'loading' }) => {
    const [status, setStatus] = useState('initial'); // initial, loading, success, error
    const [data, setData] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        // 컴포넌트 마운트 시 API 호출 시작 (초기 로딩 상태)
        if (initialState !== 'error') {
            setStatus('loading');
            setIsLoading(true);
            simulateApiCall(initialState).then((response) => {
                setData(response.data || response);
                if (response.success && !response.loading) {
                    setStatus('success');
                } else if (!response.success) {
                    // API 실패 시, 에러 상태로 전환 및 법적 경고 활성화
                    setStatus('error');
                }
                setIsLoading(false);
            });
        } else {
            // 초기 로딩 시 강제로 오류 상태를 노출하여 Funnel 유도 (가장 중요한 부분)
             setData({ success: false, code: 403, message: "접근 권한 부족. 귀하의 활동 기록에 누락된 책임 소재가 발견되었습니다.", legalRiskMessage: "미확인 데이터로 인한 잠재적 손실액이 존재합니다." });
             setStatus('error');
        }
    }, [initialState]);

    const handleCheck = async () => {
        if (isLoading) return;
        setIsLoading(true);
        setData(null);
        await simulateApiCall(initialState); // 재시도 로직
        // 실제로는 API 응답에 따라 상태를 업데이트해야 합니다.
        if (initialState === 'error') setStatus('error'); 
    };

    const renderContent = () => {
        if (isLoading) {
            return <div className="widget-content loading">데이터 분석 중... 법적 리스크가 계산되고 있습니다.</div>;
        }

        if (status === 'error' && data?.legalRiskMessage) {
             // ⭐ 에러 상태: 가장 중요한 Funnel Gateway ⭐
            return (
                <div className="widget-content error-state">
                    <h3 className="alert-title">🚨 법적 리스크 감지 경고 (CRITICAL ALERT)</h3>
                    <p className="error-message">{data.message}</p>
                    <div className="legal-warning-box">
                        <h4>⚠️ 핵심 고지 사항</h4>
                        <p>{data.legalRiskMessage}</p>
                    </div>
                    {/* 강제 CTA: 구매 버튼이 아닌 '정보 확인' 형태를 띱니다. */}
                    <button className="cta-primary risk-cta" onClick={() => alert("리스크 점수 분석 페이지로 이동합니다.")}>
                        🔥 내 리스크 점수 즉시 확인하기 (무료 진단)
                    </button>
                </div>
            );
        }

        if (status === 'success' && data?.score) {
            return (
                <div className="widget-content success-state">
                    <p className="result-text">✅ 현재 리스크 점수: <span style={{ color: '#0066CC', fontWeight: 'bold' }}>{data.score}%</span></p>
                    <p className="breakdown-text">손실 = {data.breakdown}</p>
                    <button className="cta-secondary" onClick={() => alert("상세 리스크 보고서 페이지로 이동합니다.")}>
                        📄 상세 리포트 다운로드 및 해결책 확인하기
                    </button>
                </div>
            );
        }

        return <div className="widget-content">데이터를 불러올 수 없습니다. 잠시 후 다시 시도해주세요.</div>;
    };

    return (
        <div className="loss-scorecard-container">
            <h2>📉 Quick Check: 법적 책임 점수 진단</h2>
            <button 
                className="cta-trigger" 
                onClick={handleCheck} 
                disabled={isLoading}
            >
                {isLoading ? '분석 중...' : '법적 리스크 즉시 진단 시작'}
            </button>
            <div className={`widget-card ${status === 'error' ? 'has-critical-alert' : ''}`}>
                {renderContent()}
            </div>
        </div>
    );
};

export default QuickCheckWidget;