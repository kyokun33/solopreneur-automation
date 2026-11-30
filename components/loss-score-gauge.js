/**
 * LossScoreCard State Machine Component Logic (React Hook Example)
 * @param {object} apiResponse - API 호출 결과 객체
 */
export const useLossScorecardLogic = (apiResponse) => {
    const { total_loss_usd, state, breakdown } = apiResponse.loss_scorecard;

    // 1. 상태 매핑 및 애니메이션 트리거 함수
    const calculateStateClass = (state) => {
        switch (state) {
            case 'INITIAL':
                return { css: 'initial-state', color: '#0066CC' }; // Tech Blue for initial trust
            case 'PROGRESSING':
                return { css: 'progressing-state', color: '#FF9933' }; // Amber Warning
            case 'CRITICAL':
                return { css: 'critical-state glitch-active', color: '#CC3333' }; // Red Glitch
            default:
                return { css: '', color: '#1D1D1F' };
        }
    };

    // 2. Loss Counter 업데이트 로직 (API 데이터 기반)
    const updateLossDisplay = (amount, breakdownData) => {
        console.log(`Updating loss display to $${amount.toFixed(2)}`);
        // 애니메이션 시작: Opacity 0 -> 1을 부드럽게 실행해야 함
        // CSS Transition: transition: all 1s cubic-bezier(0.25, 0.46, 0.45, 0.94);
    };

    return { calculateStateClass, updateLossDisplay };
};