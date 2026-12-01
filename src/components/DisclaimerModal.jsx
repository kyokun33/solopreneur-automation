import React, { useState, useEffect } from 'react';
import './DisclaimerModal.css'; // CSS 파일도 같이 생성 예정

const DisclaimerModal = ({ isVisible, onClose, onConsentGiven, lossTotal }) => {
    // 1. 모달의 visibility 상태를 props로 받습니다.
    if (!isVisible) return null;

    // 2. Glitch/Flicker 효과는 CSS 트랜지션과 애니메이션으로 처리합니다.
    return (
        <div className="modal-overlay glitch-effect" onClick={onClose}>
            <div 
                className="modal-content" 
                onClick={(e) => e.stopPropagation()} // 모달 내부 클릭 시 배경 오버레이는 닫히지 않도록 방지
            >
                {/* 법적 책임 경고 영역 */}
                <h2 className="warning-title">⚠️ 잠시만요, 법적 책임을 확인해야 합니다.</h2>
                <div className="legal-text">
                    <p>{`이 서비스를 이용하는 것은 귀하의 '지식 손실 방어 시스템'에 대한 충분한 이해와 동의가 전제되어야 합니다.`}</p>
                    <p className="warning-highlight">⚠️ 법적 고지: 이 서비스는 재정적 손실 및 지식 축적의 위험을 수반하며, 모든 사용자는 발생 가능한 예상 손실액에 대한 책임을 진다는 점에 동의해야 합니다. </p>
                </div>

                {/* Loss Total 표시 */}
                <div className="loss-display">
                    현재까지 추정된 최소 예상 손실액: <span id="lossTotalValue" className="warning-red">${${typeof lossTotal === 'number' ? lossTotal.toFixed(2) : '0.00'}}</span>
                </div>

                {/* 동의 체크박스 */}
                <div className="consent-area">
                    <input 
                        type="checkbox" 
                        id="legalConsent" 
                        className="consent-checkbox" 
                        onChange={(e) => onConsentGiven(e.target.checked)} 
                    />
                    <label htmlFor="legalConsent">
                        위의 법적 책임 및 예상 손실액을 모두 인지하고, 고고플랙스의 서비스 이용에 동의합니다. (필수)
                    </label>
                </div>

                {/* 버튼 액션 */}
                <div className="modal-actions">
                    <button 
                        onClick={onClose} 
                        className="btn btn-secondary"
                    >
                        취소하고 돌아가기
                    </button>
                    <button 
                        className={`btn btn-primary ${onConsentGiven ? 'active' : 'disabled'}`}
                        onClick={() => {
                            if (onConsentGiven(true)) {
                                onClose(); // 컨센트 완료 후 모달 닫기
                            }
                        }}
                        disabled={!onConsentGiven}
                    >
                        법적 동의 및 서비스 시작하기
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DisclaimerModal;