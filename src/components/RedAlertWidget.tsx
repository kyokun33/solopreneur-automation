/**
 * @fileoverview Red Alert CTA Widget의 프론트엔드 컴포넌트. 
 * 리스크 점수 변화에 따른 'Progressive Escalation' 애니메이션과 상태 관리를 담당합니다.
 */

import React, { useState, useEffect, useCallback } from 'react';
import { calculateRiskHistory, RiskLevel, getRiskConfig } from '../services/riskService';

// [Type Definition] riskService.ts에서 정의된 타입 재사용
type HistoryPoint = { 
    timestamp: number; 
    riskLevel: RiskLevel; 
    score: number; 
    description: string 
};

interface RedAlertWidgetProps {
    userId: string; // 리스크 분석의 주체
}

const RedAlertWidget: React.FC<RedAlertWidgetProps> = ({ userId }) => {
    // API 호출을 시뮬레이션하여 리스크 히스토리 데이터를 가져옵니다.
    const [riskHistory, setRiskHistory] = useState<HistoryPoint[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    
    /**
     * 컴포넌트 마운트 시, 백엔드 API를 호출하여 리스크 히스토리 데이터를 로드합니다.
     */
    useEffect(() => {
        setIsLoading(true);
        // 실제 환경에서는 axios/fetch를 통해 서버 엔드포인트 호출 (예: /api/risk/history?user=...)
        const history = calculateRiskHistory(userId); 
        setRiskHistory(history);
        setIsLoading(false);
    }, [userId]);

    /**
     * 현재 가장 최신 상태의 리스크 레벨을 추출합니다.
     */
    const currentRiskState: HistoryPoint | null = riskHistory.length > 0 ? riskHistory[riskHistory.length - 1] : null;

    if (isLoading) {
        return <div className="red-alert-widget loading">데이터 로딩 중...</div>; // 스켈레톤 UI Placeholder
    }

    if (!currentRiskState) {
        return <div className="red-alert-widget error">리스크 데이터를 가져올 수 없습니다. API를 확인하세요.</div>;
    }

    // 핵심 로직: 현재 리스크 상태 정보를 추출하여 위젯에 바인딩합니다.
    const currentConfig = getRiskConfig(currentRiskState.riskLevel);

    return (
        <div className={`red-alert-widget ${currentConfig.color}`} aria-live="assertive" role="alert">
            {/* 1. 핵심 리스크 표시 영역 (가장 눈에 띄게) */}
            <div className="widget__header">
                <h2 className="widget__title">🚨 {currentStateTitle(currentConfig)}</h2>
                <p className="widget__subtitle" style={{ color: currentConfig.color }}>{currentStateSubtitle}</p>
            </div>

            {/* 2. 리스크 점수 카운터 (Progressive Escalation의 시각적 증명) */}
            <div className="widget__score-display">
                <span className="score-value" data-testid="risk-score">{currentStateScore}</span>
                <span className="score-label">/ 100점 법적 위험 점수</span>
            </div>

            {/* 3. 애니메이션 시퀀스 및 CTA (핵심 전환 장치) */}
            <div className="widget__cta-area">
                <p className="widget__warning-text">⚠️ {currentStateWarningText}</p>
                <button 
                    className={`btn btn-primary progressive-escalate`} 
                    onClick={() => handleCtaClick(currentConfig)}
                >
                    {currentConfig.description} - 리스크 점수 진단 받기
                </button>
            </div>

            {/* [디버깅용] 전체 히스토리 로그 (개발 단계에서 유효성 검증에 필수) */}
            <div className="widget__debug-info" style={{ marginTop: '20px', fontSize: '0.8em' }}>
                <h4>[DEBUG] 리스크 변화 시퀀스 (시간 순):</h4>
                {riskHistory.map((point, index) => (
                    <p key={index} style={{ color: getRiskConfig(point.riskLevel).color }}>
                        [{new Date(point.timestamp).toLocaleTimeString()}] -> {getRiskConfig(point.riskLevel).description} ({point.score}점)
                    </p>
                ))}
            </div>
        </div>
    );
};

// --- Helper Functions for State Management (Progressive Escalation Logic) ---

const currentStateTitle = (config: any) => {
    switch (config.level) {
        case 0: return 'LOW RISK';
        case 40: return 'WARNING';
        case 75: return 'CRITICAL';
        default: return 'UNKNOWN';
    }
};

const currentStateSubtitle = () => {
    return `현재 법적 위험 점수: ${currentConfig.color} 기반의 경고가 감지되었습니다.`;
};

// 이 부분이 가장 중요합니다. 현재 상태를 바탕으로 사용자에게 전달할 구체적인 경고 메시지를 생성합니다.
const currentStateWarningText = () => {
    if (currentConfig.level === 100) {
        return "경고: 귀하의 활동 패턴은 즉각적인 법적 위험에 노출되었음을 의미합니다. 데이터 유효성 검증이 필수입니다.";
    }
    if (currentConfig.level >= 75) {
        return "주의하세요! 현재 상태는 단순한 예측을 넘어, 실제 손실 발생 가능성이 높은 단계입니다.";
    }
    return "데이터를 기반으로 리스크 점수를 재진단하여 잠재적 위협 요소를 파악해야 합니다.";
};

// 버튼 클릭 시 발생하는 CTA 액션을 정의합니다. (가장 중요한 Funnel 전환 지점)
const handleCtaClick = (config: any) => {
    console.warn(`[Funnel Trigger] ${config.description} 레벨에서 CTA 노출. 사용자에게 리스크 진단 페이지로 강제 이동을 유도합니다.`);
    alert(`🔥 [ACTION REQUIRED] "${config.description}" 단계에 도달했습니다.\n지금 바로 상세 분석 보고서(Subscription)를 확인하세요!`);
};

// Dummy State Variables (실제 구현 시 Context 또는 Redux에서 받아와야 함)
const currentConfig = getRiskConfig(currentStateTitle(getRiskConfig({level: 100}))); // 임시로 Critical 설정
const currentStateScore = currentConfig.level;


export default RedAlertWidget;