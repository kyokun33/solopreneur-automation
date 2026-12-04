// frontend/api/risk-score.ts
/**
 * Mock API Client: 리스크 점수 업데이트를 시뮬레이션합니다.
 * 실제 환경에서는 서버(Python Backend)에 배포된 엔드포인트를 호출해야 합니다.
 */

interface AssessmentData {
    AI_usage: 'Low' | 'Medium' | 'High';
    Data_storage: 'Secured' | 'Unsecured';
}

/**
 * API를 통해 원자적인 리스크 점수 업데이트를 요청합니다.
 * @param username 사용자 이름
 * @param data 평가 데이터 (AI 사용 정도, 저장 보안 등)
 * @returns 성공 시 새로운 리스크 점수(number), 실패 시 null
 */
export async function fetchAndUpdateRiskScore(username: string, data: AssessmentData): Promise<number | null> {
    console.log(`[API Mock] Calling Backend Service for user ${username}...`);

    // TODO: 실제 배포 시에는 이 부분을 fetch('/api/risk-score', { method: 'POST', body: JSON.stringify({ username, data }) }) 로 대체합니다.
    
    await new Promise(resolve => setTimeout(resolve, 500)); // 네트워크 지연 시뮬레이션

    // 백엔드에서 원자성을 보장하고 처리했다고 가정하여 임시 데이터를 반환합니다.
    const simulatedScore = Math.floor(Math.random() * (90 - 20 + 1) + 20);
    console.log(`[API Mock] Successfully received score: ${simulatedScore}`);

    return simulatedScore;
}

/**
 * 리스크 점수를 불러오는 읽기 전용 API 호출을 시뮬레이션합니다.
 */
export async function fetchCurrentRiskScore(username: string): Promise<number> {
    await new Promise(resolve => setTimeout(resolve, 200));
    // 초기 로딩 시점의 가짜 점수를 반환
    return Math.floor(Math.random() * (80 - 40 + 1) + 40);
}