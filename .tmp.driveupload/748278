// [CODE: lossScorecard_flow_stress_test.cy.js]
describe('Loss Scorecard Stress Test - Time-Based Funnel Flow', () => {
  const initialInputs = { hoursSpent: 0, riskFactors: [] };

  beforeEach(() => {
    // 초기화 및 Mock API 설정 (실제 환경의 로직을 모방)
    cy.visit('/funnel/gateway'); // Funnel Gateway URL 가정
    cy.intercept('POST', '/api/calculate-loss').as('calcLoss');
  });

  it('should transition through Low -> Warning -> Critical state with correct animation timing', () => {
    // 1. Initial Load Test (Low Risk State)
    cy.get('[data-testid="loss-scorecard"]').should('be.visible');
    cy.wait('@calcLoss').then(interception => {
      const lowLoss = interception.response.body;
      expect(lowLoss.state).to.equal('Low');
      // Assert initial color/animation state (e.g., no pulse, normal color)
      cy.get('.loss-scorecard-widget').should('have.class', 'risk-normal'); 
    });

    // 2. Simulate Time Passage and Risk Accumulation (Transition to Warning)
    cy.log('--- Simulating time passage: Low -> Warning ---');
    cy.get('[data-testid="input-area"]').type('10'); // 예시 입력값으로 시간 증가 시뮬레이션
    cy.get('[data-testid="calculate-button"]').click();

    // Wait for the state change and visual update
    cy.wait('@calcLoss').then(interception => {
      const warningLoss = interception.response.body;
      expect(warningLoss.state).to.equal('Warning');
      // Assert Warning color class applied (e.g., yellow/orange)
      cy.get('.loss-scorecard-widget').should('have.class', 'risk-warning'); 
    });

    // 3. Simulate Major Risk Event (Transition to Critical - Peak Horror Moment)
    cy.log('--- Simulating major risk event: Warning -> Critical ---');
    cy.get('[data-testid="input-area"]').type('50'); // 예시 입력값으로 리스크 급증 시뮬레이션
    cy.get('[data-testid="calculate-button"]').click();

    // Wait for the final critical state calculation
    cy.wait('@calcLoss').then(interception => {
      const criticalLoss = interception.response.body;
      expect(criticalLoss.state).to.equal('Critical');
      // Assert Critical color AND mandatory animation class (Pulse/Glitch)
      cy.get('.loss-scorecard-widget').should('have.class', 'risk-critical animate-pulse-strong'); 
    });

    // Final check: Ensure the CTA text is loss-based and non-purchase focused.
    cy.get('[data-testid="cta-button"]').contains('지금 리스크를 진단하고 막을 수 있습니다.');
  });
});