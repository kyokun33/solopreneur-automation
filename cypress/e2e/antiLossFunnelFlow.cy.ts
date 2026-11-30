// Cypress 테스트는 항상 전역 상태를 초기화하는 것이 중요하므로, setup을 명확히 합니다.

describe('Anti-Loss Funnel Flow E2E Test Suite', () => {
  const HIGH_LOSS_SCORE = 1500; // 고위험 시나리오용 점수
  const LOW_LOSS_SCORE = 300;   // 저위험/중간 테스트용 점수

  beforeEach(() => {
    cy.visit('/anti-loss-funnel'); // 랜딩 페이지 경로 가정
    // 초기 로드 상태를 위해 필요한 더미 데이터 주입 (Mocking)
  });

  it('1. [SUCCESS] Low Risk State: A/B 테스트 기반의 전환 플로우가 정상 작동하는지 검증', () => {
    cy.window().then((win) => {
      // Mock Loss Calculator Hook 실행을 강제하여 'LOSS_CALCULATED' 상태 도달 시뮬레이션
      win.setMockLossData({ lossScore: LOW_LOSS_SCORE, riskAreas: [{ areaName: "계약서 검토", lossValue: 100 }] });
    });

    // Funnel Gateway가 CRO Selection Gate를 표시하는지 확인 (A/B 테스트 모드)
    cy.contains('최소한의 안심 장치를 찾으셨나요?').should('be.visible');
    
    // A 옵션 (Micro Audit Report) 클릭 및 다음 단계로 이동 시뮬레이션
    cy.get('[data-testid="option-a"]').click(); 
    cy.url().should('include', '/micro-audit/start'); // 성공적인 경로 전환 확인

  });

  it('2. [CRITICAL] High Risk State: 즉각 구독 유도 플로우가 고위험 점수에서 강제 실행되는지 검증', () => {
    cy.window().then((win) => {
      // Mock Loss Calculator Hook 실행을 강제하여 'LOSS_CALCULATED' 상태 도달 시뮬레이션
      win.setMockLossData({ lossScore: HIGH_LOSS_SCORE, riskAreas: [{ areaName: "규정 준수", lossValue: 150 }] });
    });

    // Funnel Gateway가 고위험 경고 메시지를 표시하는지 확인
    cy.contains('🚨 현재 당신의 예상 비용 손실').should('be.visible');
    cy.get('[data-testid="immediate-subscription-cta"]').should('exist'); // 즉시 구독 CTA 존재 여부 검증

    // CTA 클릭 및 결제 플로우 진입 시뮬레이션
    cy.get('[data-testid="immediate-subscription-cta"]').click(); 
    cy.url().should('include', '/checkout/high-risk-audit'); // 높은 전환율의 결제 페이지로 이동 확인
  });

  it('3. [EDGE CASE] Funnel Gateway 진입 전 상태(INITIAL)에서의 UI 동작 검증', () => {
    // 데이터가 없는 초기 상태에서 CTA 버튼이 비활성화되어 있는지, 또는 로딩 스피너만 표시되는지 확인합니다.
    cy.get('.funnel-gateway').should('not.exist'); 
  });

});