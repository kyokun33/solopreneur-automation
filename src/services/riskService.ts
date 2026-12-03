/**
 * @fileoverview Red Alert CTA Widget을 위한 리스크 점수 시간 흐름 계산 서비스 (Mockup)
 * 이 서비스는 실제 백엔드 API 호출 대신, 단계적 위험 증가 시퀀스를 시뮬레이션합니다.
 */

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

/**
 * 리스크 레벨별 공포감 증폭 정도와 색상을 정의합니다. [근거: 2026-12-03]
 */
const RISK_LEVEL_CONFIG: Record<RiskLevel, { level: number; color: string; description: string }> = {
    LOW:     { level: 0, color: '#4CAF50',   description: '안정적 (Low Risk)' },
    MEDIUM:  { level: 40, color: '#FFC107',  description: '주의 필요 (Moderate Risk)' }, // 경고색 계열 사용 지시 준수
    HIGH:    { level: 75, color: '#F44336',  description: '심각한 위험 감지 (High Risk)' },
    CRITICAL:{ level: 100, color: '#CC3333', description: '즉각적 법적 위협! (Critical Danger)' } // Red Alert 강조색
};

/**
 * 가상 사용자 데이터를 기반으로 시간 흐름에 따른 리스크 점수 시퀀스를 계산합니다.
 * @param userId 사용자의 고유 ID
 * @returns {Array<{ timestamp: number; riskLevel: RiskLevel; score: number; description: string }>} 위험 변화 기록 배열
 */
export function calculateRiskHistory(userId: string): Array<{ timestamp: number, riskLevel: RiskLevel, score: number, description: string }> {
    console.log(`[Service] 리스크 히스토리 계산 시작 (User ID: ${userId})...`);

    // 시뮬레이션 시간 (예: 지난 5분 간의 위험 변화)
    const history: Array<{ timestamp: number, riskLevel: RiskLevel, score: number, description: string }> = [];
    let currentScore = 0;

    // 1. 초기 상태 (Low Risk) - 시뮬레이션 시작점
    history.push({
        timestamp: Date.now() - 300000, // 5분 전
        riskLevel: 'LOW',
        score: 5,
        description: RISK_LEVEL_CONFIG.LOW.description
    });

    // 2. Medium Risk 진입 (점진적 증폭 시작)
    currentScore = 30;
    history.push({
        timestamp: Date.now() - 200000, // 3분 전
        riskLevel: 'MEDIUM',
        score: currentScore,
        description: RISK_LEVEL_CONFIG.MEDIUM.description
    });

    // 3. High Risk 진입 (위험 증폭 가속)
    currentScore = 65;
    history.push({
        timestamp: Date.now() - 50000, // 50초 전
        riskLevel: 'HIGH',
        score: currentScore,
        description: RISK_LEVEL_CONFIG.HIGH.description
    });

    // 4. Critical Alert (최대 위험) - 현재 시점 직전
    currentScore = 92;
    history.push({
        timestamp: Date.now() - 10000, // 10초 전
        riskLevel: 'HIGH', // High에서 시작하며 급상승함을 암시
        score: currentScore,
        description: `${RISK_LEVEL_CONFIG.HIGH.description} (점진적 증가 감지)`
    });

    // 5. 최종 Critical Alert (현재) - Funnel CTA 노출 시점
    const finalRiskLevel = 'CRITICAL';
    history.push({
        timestamp: Date.now(),
        riskLevel: finalRiskLevel,
        score: 100, // 최대치
        description: `${RISK_LEVEL_CONFIG.CRITICAL.description} - 지금 당장 조치가 필요합니다.`
    });

    return history;
}

/**
 * 특정 리스크 레벨에 대한 스타일 정보만 가져옵니다.
 */
export function getRiskConfig(level: RiskLevel): typeof RISK_LEVEL_CONFIG[RiskLevel] {
    return RISK_LEVEL_CONFIG[level];
}