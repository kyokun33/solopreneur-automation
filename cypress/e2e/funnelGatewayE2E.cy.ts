import { defineConfig } from 'cypress';

// Cypress 설정 파일입니다. (실제 프로젝트라면 cypress.config.js가 있을 것입니다.)
const e2e = defineConfig({
    viewportWidth: 1280,
    viewportHeight: 720,
    baseUrl: 'http://localhost:3000', // 가정된 실행 URL
});

describe('Funnel Gateway V2.0 E2E 테스트 스위트 (Anti-Loss Funnel)', () => {

    // 초기 상태 설정을 위한 가짜 컴포넌트 렌더링을 시뮬레이션합니다.
    beforeEach(() => {
        // 실제 환경에서는 이 페이지에 FunnelGatewayV2가 마운트됩니다.
        cy.visit('/funnel-gateway/initial');
    });

    /**
     * Scenario 1: Success Path (성공적인 법적 동의 및 데이터 제출)
     * 목표: 사용자가 리스크를 인지하고, 법적 고지를 통과한 뒤, 유효 데이터를 제출하여 가장 낮은 손실액으로 전환하는 플로우 검증.
     */
    it('✅ [Success] Success Path Test: Legal Consent -> Data Submit (Optimistic)', () => {
        cy.log("--- Starting Success Scenario ---");

        // 1. 초기 리스크 인지 단계에서 다음 버튼 클릭 (Step 2로 이동)
        cy.contains('다음 단계로 이동하기').click();
        cy.get('[data-testid="legal-consent-button"]').should('be visible');

        // 2. 법적 동의 완료 (State Transition)
        cy.contains('법적 고지 동의하기').click();
        cy.log("Legal consent achieved.");

        // 3. 데이터 입력 단계 진입 및 기다림 (Step 3)
        cy.get('[data-testid="loss-counter"]').should('contain', '$'); // 카운터가 활성화되었는지 확인

        // 4. 최종 CTA 버튼 클릭: 성공 시나리오를 강제로 유도하여 테스트 진행
        // 실제로는 랜덤이므로, 여기서는 '성공' 메시지가 나올 때까지 기다리는 로직을 가정합니다.
        cy.contains('🚀 리스크 회피 플랜 실행 및 데이터 제출').click();

        // 5. 결과 검증: 성공 시나리오의 UI가 나타나는지 확인 (Success State)
        cy.get('.color-green').should('contain', 'Mission Success!');
    });


    /**
     * Scenario 2: Error Path (데이터 유효성 오류 또는 실패로 인한 이탈)
     * 목표: 사용자가 데이터를 제출했으나, 리스크를 감당할 수 없거나 데이터에 결함이 있어 Funnel을 빠져나가는 플로우 검증.
     */
    it('🐛 [Error] Error Path Test: Data Submit Failure (Pessimistic)', () => {
        cy.log("--- Starting Error Scenario ---");

        // 1. 성공 경로와 동일하게 법적 동의까지 진행합니다.
        cy.contains('다음 단계로 이동하기').click();
        cy.contains('법적 고지 동의하기').click();
        cy.get('[data-testid="loss-counter"]').should('be visible');

        // 2. 최종 CTA 버튼 클릭: 실패 시나리오가 발생하도록 유도 (테스트 환경에서 Mocking 필요)
        cy.contains('🚀 리스크 회피 플랜 실행 및 데이터 제출').click();

        // 3. 결과 검증: 오류/이탈 시나리오의 UI가 나타나는지 확인 (Error State)
        cy.get('.color-red').should('contain', 'Funnel Failed');
    });


    /**
     * Scenario 3: Abandon Path (법적 동의 전 이탈)
     * 목표: 사용자가 리스크를 인지했으나, 법적 책임감이나 시간이 부족하여 Funnel을 중간에 포기하는 플로우 검증.
     */
    it('⏳ [Abandon] Abandon Path Test: Legal Consent Skip', () => {
        cy.log("--- Starting Abandon Scenario ---");

        // 1. 초기 단계 진입 (Step 1)
        cy.contains('다음 단계로 이동하기').click();

        // 2. 법적 동의를 건너뛰고 바로 이탈하는 행동을 시뮬레이션합니다.
        // 실제 환경에서는 백 버튼이나 뒤로 가기(Back Button) 이벤트가 필요하며, 이를 Mocking 합니다.
        cy.window().then((win) => {
            // History API를 사용하여 강제로 이전 페이지로 이동 (이탈 시뮬레이션)
            win.history.back(); 
        });

        // 3. 검증: 이탈 후에는 전환 CTA가 비활성화되거나, 경고창만 남아있는지 확인해야 합니다.
        cy.get('button').should('not.be.visible'); // 모든 액션 버튼이 사라져야 함 (또는 disable)
    });

});