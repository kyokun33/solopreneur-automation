/**
 * @fileOverview Risk Score Calculation Engine API Contract Definition (v1.0)
 * 이 계약서는 Frontend(FE), Backend(BE)가 반드시 준수해야 할 기술 사양입니다.
 * 모든 로직은 'Quantitative Fear'를 목표로 합니다.
 */

// ====================================================
// 🔒 1. INPUT SCHEMA DEFINITION (Request Body)
// 사용자의 활동 데이터와 맥락적 정보를 입력받습니다.
// ====================================================

export interface UserInputData {
    /**
     * 사용자 프로필 정보: 유료 기능 이용 여부, 경력 수준 등.
     */
    userProfile: {
        isPremiumUser: boolean; // [근거: 지난 의사결정 로그 - 해결책(고가)로 진입시키기 위함]
        accountAgeDays: number;
    };

    /**
     * 분석 대상 데이터의 정합성 점수 (0.0 ~ 1.0). 1에 가까울수록 안전함.
     * 낮은 점수는 '미검증' 데이터를 의미합니다. [근거: Self-RAG]
     */
    dataIntegrityScore: number;

    /**
     * 콘텐츠 내 개인 식별 정보(PII)의 감지 개수 (예: 이름, 주민번호, 회사명).
     */
    detectedPiiCount: number; // [근거: Hyunbin - Scenario 2]

    /**
     * 규정 위반 플래그 배열. 각 항목은 해당 플래그가 발생했는지 여부를 나타냅니다.
     * 예: ['copyright', 'policyViolation']
     */
    complianceFlags: ('copyright' | 'policyViolation')[]; // [근거: Hyunbin - Scenario 3]

    /**
     * 사용자가 현재 보고 있는 콘텐츠의 예상 잠재적 영향 범위 (Small, Medium, Large).
     */
    contentScopeImpact: 'Small' | 'Medium' | 'Large';
}


// ====================================================
// ✨ 2. OUTPUT SCHEMA DEFINITION (Response Body)
// 사용자가 Funnel에서 즉각적으로 보고 받을 결과값들입니다.
// ====================================================

export interface RiskScoreResult {
    /**
     * 최종 산출된 위험 점수 (0 ~ 100). 숫자로 공포감을 자극합니다. [근거: Self-RAG]
     */
    riskScore: number;

    /**
     * 계산된 예상 손실액 ($X$). 소수점 처리를 통해 구체적이고 위협적으로 제시해야 합니다. [근거: Hyunbin - 모든 시나리오]
     */
    estimatedLossAmountUSD: number; // 예: 12345.67

    /**
     * 위험 레벨 분류 (Warning, Critical, Catastrophe). 이 값에 따라 UI 경고 애니메이션이 달라져야 합니다. [근거: 지난 의사결정 로그]
     */
    riskLevel: 'LowRisk' | 'Warning' | 'Critical' | 'Catastrophe';

    /**
     * 점수 산출의 근거가 되는 상세 Breakdown 객체. (투명성 확보를 위해 필수). [근거: Self-RAG - 투명성 확보]
     */
    breakdown: {
        dataIntegrityImpactScore: number; // 데이터 정합성 기여도
        piiPenaltyAmountUSD: number;       // PII 위반에 따른 벌금액
        compliancePenaltyAmountUSD: number;// 규정 위반에 따른 벌금액
        baseLossRateContributionUSD: number; // 기본 시간 비용 기반 손실액
    };

    /**
     * 사용자에게 보여줄 핵심 액션 문구 (CTA). 공포를 자극하며 행동을 유도해야 합니다. [근거: Self-RAG, 지난 의사결정 로그]
     */
    suggestedActionMessage: string;
}


// ====================================================
// ⚙️ 3. SERVICE LOGIC MOCKUP (Backend Implementation)
// 실제 로직 구현 시 이 함수를 중심으로 개발을 진행합니다.
// ====================================================

/**
 * 사용자의 입력 데이터를 기반으로 위험 점수와 손실액을 계산하는 핵심 엔진.
 * @param inputData API 요청 본문 데이터
 * @returns RiskScoreResult 객체
 */
export function calculateRiskScore(inputData: UserInputData): RiskScoreResult {
    // ⚠️ WARNING: 실제 구현 시, 이 함수는 복잡한 가중치 기반 로직을 포함해야 합니다.

    let totalLoss = 0;
    let scoreSum = 0;
    const breakdown: any = {};

    // 1. 데이터 정합성 기여도 계산 (가장 기본적이고 만연한 리스크)
    const integrityScorePenalty = Math.max(0, (1 - inputData.dataIntegrityScore) * 50); // 최대 50점 감점 가능
    totalLoss += integrityScorePenalty * 5; // 시간당 비용으로 환산하여 손실액 추가
    scoreSum += integrityScorePenalty;

    breakdown.dataIntegrityImpactScore = integrityScorePenalty;


    // 2. PII 위반 페널티 계산 (Scenario 2 - Critical)
    if (inputData.detectedPiiCount > 0) {
        // Hyunbin의 법적 자문 비용을 반영하여 가중치를 부여합니다.
        const piiPenalty = inputData.detectedPiiCount * 150; // 건당 페널티 가정
        totalLoss += piiPenalty;
        scoreSum += Math.min(20, inputData.detectedPiiCount * 3); // 최대 20점 반영

        breakdown.piiPenaltyAmountUSD = piiPenalty;
    } else {
        breakdown.piiPenaltyAmountUSD = 0;
    }


    // 3. 규정 위반 페널티 계산 (Scenario 3 - Catastrophe)
    if (inputData.complianceFlags.includes('copyright')) {
        const copyrightPenalty = 25000; // 초기 소송 비용 반영
        totalLoss += copyrightPenalty;
        scoreSum += 40; // 고점수 기여

        breakdown.compliancePenaltyAmountUSD = copyrightPenalty;
    } else if (inputData.complianceFlags.includes('policyViolation')) {
         const policyPenalty = 10000;
        totalLoss += policyPenalty;
        scoreSum += 25;
        breakdown.compliancePenaltyAmountUSD = policyPenalty;
    } else {
        breakdown.compliancePenaltyAmountUSD = 0;
    }

    // 최종 점수 및 레벨 할당 (Normalization)
    const finalScore = Math.min(100, scoreSum + (inputData.contentScopeImpact === 'Large' ? 15 : 0));
    let riskLevel: RiskScoreResult['riskLevel'];
    if (finalScore < 30) {
        riskLevel = 'LowRisk';
    } else if (finalScore < 60) {
        riskLevel = 'Warning'; // 사소한 실책 단계
    } else if (finalScore < 90) {
        riskLevel = 'Critical'; // 규제 위반, 법적 리스크 노출
    } else {
        riskLevel = 'Catastrophe'; // 소송, 사업 연속성 위험
    }

    // CTA 문구 자동 생성 로직 (가장 중요함)
    const actionMessage = `현재 예상 리스크 점수는 ${finalScore.toFixed(0)}점이며, 즉각적인 검토를 통해 최소 $${totalLoss.toFixed(2)}의 잠재 손실을 방어해야 합니다.`;


    return {
        riskScore: Math.round(finalScore), // 반올림하여 정수 점수로 제시
        estimatedLossAmountUSD: parseFloat(totalLoss.toFixed(2)),
        riskLevel: riskLevel,
        breakdown: breakdown,
        suggestedActionMessage: actionMessage
    };
}

export { calculateRiskScore };