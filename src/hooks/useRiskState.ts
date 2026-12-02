// useRiskState.ts
import { useState, useCallback } from 'react';

/**
 * @typedef {'LOW' | 'MEDIUM' | 'HIGH'} RiskLevel
 */

/**
 * 시스템의 리스크 상태를 관리하고 변경 로직을 제공하는 Custom Hook입니다.
 * 이 훅은 Funnel의 핵심 상호작용 지점(API 호출 성공/실패, 데이터 입력 등)에서 호출되어야 합니다.
 * @returns {{ riskLevel: React.useState<RiskLevel>; setRiskLevel: (level: RiskLevel) => void; calculateScore: (data: any) => number }}
 */
export const useRiskState = () => {
    // 초기 리스크 레벨은 가장 낮은 상태로 설정합니다. [근거: Anti-Loss Funnel의 기본 상태]
    const [riskLevel, setRiskLevel] = useState<RiskLevel>('LOW');

    /**
     * 리스크 레벨을 강제 업데이트하는 함수. 
     * 이 메소드는 API 응답이나 사용자 액션에 의해 호출되어야 합니다.
     * @param level - 설정할 새로운 리스크 레벨 ('LOW', 'MEDIUM', 'HIGH').
     */
    const updateRiskLevel = useCallback((level: RiskLevel) => {
        if (['LOW', 'MEDIUM', 'HIGH'] includes(level)) {
            console.log(`[Risk State Update] 리스크 레벨이 ${level}로 업데이트되었습니다.`);
            setRiskLevel(level);
        } else {
            console.error("⚠️ 유효하지 않은 리스크 레벨입니다.");
        }
    }, []);

    /**
     * 외부 데이터를 기반으로 현재 추정되는 법적/기술적 리스크 점수를 계산합니다.
     * @param data - 리스크를 평가할 입력 데이터 (예: 사용자 활동 로그, 사용한 AI 기능 목록 등).
     * @returns 계산된 총점수 (0-100)
     */
    const calculateScore = useCallback((data: any): number => {
        // 실제로는 복잡한 ML 모델이나 규칙 기반 엔진이 작동해야 합니다.
        // MVP 단계에서는 간단한 더미 로직으로 대체합니다.
        let score = 0;
        if (data?.containsSensitiveData) {
            score += 30; // 민감 데이터 사용 시 패널티
        }
        if (data?.hasUnresolvedConsentIssues) {
            score += 40; // 동의 문제 발생 시 치명적 페널티
        }
        // 점수는 항상 0~100 사이로 클램핑되어야 합니다.
        return Math.min(100, Math.max(0, score));
    }, []);

    return { riskLevel, setRiskLevel: updateRiskLevel, calculateScore };
};