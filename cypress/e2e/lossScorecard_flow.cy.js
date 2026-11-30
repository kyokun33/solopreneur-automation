// cypress/e2e/lossScorecard_flow.cy.js - E2E 테스트 플로우 정의

describe('Loss Scorecard Funnel Flow Test (Cypress)', () => {
    const LOSS_SCORECARD_URL = '/landing'; // 가상의 랜딩 페이지 URL

    beforeEach(() => {
        // 초기 로드 시, 최소한의 데이터가 보이도록 페이지를 설정합니다.
        cy.visit(LOSS_SCORECARD_URL); 
        cy.get('.Loss Scorecard Widget').should('be.visible'); // 위젯 존재 확인
    });

    it('✅ Funnel Start: 기본 상태에서 Loss Scorecard가 초기화되는지 검증', () => {
        // 초기 로드 시, 계산 전의 가이드라인 텍스트를 확인합니다.
        cy.contains('진단을 시작하여 당신이 직면한 잠재적 손실을 계산하세요.').should('be.visible');
    });

    it('✅ Funnel Event: 데이터를 입력하고 버튼 클릭 후 상태 변화(State Transition) 검증', () => {
        // 1. Step 1: 시간 손실 데이터 입력 (Input Data Injection)
        cy.get('#hours').type('3'); // 3시간 손실로 가정
        
        // 2. Step 2: 지연 일수 데이터 입력
        cy.get('#days').type('5'); // 5일 지연으로 가정

        // 3. Step 3: Action Trigger (State Transition)
        cy.contains('손실 계산 및 진단 실행하기').click();

        // 4. 검증 Point A: Loss Score의 변화 확인 (핵심 Assert)
        const expectedLoss = (3 * 55 + 5 * 500); // 초기 손실(165) + 지연 페널티(2500) = 2665
        cy.get('.text-6xl').invoke('text').then((text) => {
            const lossValue = parseInt(text.replace(/[$,]/g, ''), 10);
            expect(lossValue).to.equal(expectedLoss);
        });

        // 5. 검증 Point B: 상세 Breakdown 섹션의 데이터 무결성 확인
        cy.get('.bg-[#FEEAEA]').within(() => {
            cy.contains('초기 예상 손실분 (시간 기반):').parent().text().should('contain', '$165'); // 3 * 55
            cy.contains('추가 리스크 비용 (지연/데이터 미활용):').parent().text().should('contain', '$2500'); // 5 * 500
        });

        // 6. 검증 Point C: UX 반응성 확인 (CTA 활성화)
        cy.get('.w-full').should('have.class', 'bg-[#CC3333]');
    });
});