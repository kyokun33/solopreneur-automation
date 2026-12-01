import React, { useState } from 'react';
import './DisclaimerGate.css'; // 별도 CSS 파일 필요 가정

/**
 * @component DisclaimerGate
 * @description 필수 법적 책임 고지 게이트 컴포넌트. 다음 단계로 진행하기 위한 능동적인 동의(Active Consent)를 요구합니다. [근거: CEO 지시]
 * @param {function} onConsent - 사용자가 '모든 것에 동의' 버튼을 눌렀을 때 호출될 콜백 함수.
 */
const DisclaimerGate = ({ onConsent }) => {
    const [isAgreed, setIsAgreed] = useState(false);

    // 이 함수는 사용자에게 모든 법적 텍스트와 리스크를 명확히 인지시킵니다.
    const handleAcceptance = () => {
        setIsAgreed(true);
        // Simulate API call to log consent and proceed
        console.log("User has actively consented to all terms and risks.");
        onConsent(); // 성공적으로 동의했으므로 상위 컴포넌트 로직을 실행합니다.
    };

    return (
        <div className={`disclaimer-gate ${isAgreed ? 'agreed' : ''}`}>
            <h1>⚠️ 서비스 이용 전, 필수 법적 고지 사항</h1>
            <p>본 서비스를 사용하시기 전에 다음의 내용을 **반드시 숙지**하셔야 합니다. 이는 귀하와 고고플랙스 간의 모든 거래에 대한 최종적인 법적 동의를 의미합니다.</p>

            {/* 📜 TOS 핵심 내용 요약 (실제로는 API로 로드되어야 함) */}
            <div className="tos-section">
                <h2>1. 면책 조항 및 리스크 고지</h2>
                <ul>
                    <li>고고플랙스는 제공되는 모든 정보의 정확성이나 적합성을 보증하지 않습니다.</li>
                    <li>사용자가 본 정보를 기반으로 발생한 재정적 손실(Loss)은 전적으로 사용자 책임입니다. [근거: 지난 의사결정 로그]</li>
                    <li>본 시스템은 '예상 비용'을 제시할 뿐, 법적 구속력이 있는 확정 금액이 아닙니다.</li>
                </ul>
            </div>

            {/* 🚨 핵심 동의 버튼 */}
            <div className="consent-area">
                {!isAgreed && (
                    <>
                        <p>모든 리스크와 조건을 충분히 인지하셨습니까?</p>
                        <button
                            className="btn btn-danger" // Warning Red 계열 사용
                            onClick={handleAcceptance}
                            disabled={!isAgreed}
                        >
                            ✅ 모든 조건 동의 및 서비스 이용 시작 (진행 불가 시 법적 책임 전가)
                        </button>
                    </>
                )}

                {isAgreed && (
                    <p className="success-message">🎉 법적 게이트를 통과했습니다. 이제 안전하게 서비스를 사용하실 수 있습니다.</p>
                )}
            </div>
        </div>
    );
};

export default DisclaimerGate;