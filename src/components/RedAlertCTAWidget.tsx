import React from 'react';

// 🚨 TypeScript Interface 정의: 모든 상태 변화를 타입으로 강제하여 안정성 확보
interface RedAlertState {
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  lossScore: number; // 현재 계산된 손실 점수 ($)
  errorMessage?: string; // API 실패 시 표시할 에러 메시지
}

// 🎨 스타일 상수 정의 (CSS Variables를 React로 변환하여 관리)
const getStyles = (level: RedAlertState['riskLevel']) => {
  switch (level) {
    case 'critical':
      return { color: '#FF0000', bg: '#FFDDDD', text: '#8B0000' }; // 공포 극대화 레드
    case 'high':
      return { color: '#CC3333', bg: '#FFEEEE', text: '#A02020' }; // 경고 레벨
    case 'medium':
      return { color: '#FFA500', bg: '#FFFFE0', text: '#8B4513' }; // 주의 레벨 (오렌지)
    case 'low':
    default:
      return { color: '#6A5ACD', bg: '#F5F5F7', text: '#483D8B' }; // 일반 정보성 파랑/보라
  }
};

/**
 * @description Red Alert CTA 위젯 컴포넌트. 
 * 리스크 레벨과 손실 점수에 따라 동적으로 UI/UX를 변화시키고 Funnel 진입을 유도합니다.
 * [근거: Designer 스펙 v1.0, 지난 의사결정 로그]
 */
const RedAlertCTAWidget: React.FC<RedAlertState> = ({ 
  riskLevel, 
  lossScore, 
  errorMessage 
}) => {
  const styles = getStyles(riskLevel);

  // 🐛 에러 상태 처리 (가드)
  if (errorMessage) {
    return (
      <div style={{ border: `2px solid ${styles.color}`, padding: '20px', borderRadius: '12px', backgroundColor: styles.bg }}>
        <h3 style={{ color: styles.text }}>🚨 시스템 오류 발생 🚨</h3>
        <p style={{ color: styles.text, fontWeight: 'bold' }}>{errorMessage}</p>
        <p className="developer-note">개발팀에서 API 모듈을 확인해주세요.</p> {/* 개발자 참고용 */}
      </div>
    );
  }

  // 📈 리스크 레벨에 따른 카피라이팅 동적 변경 (Anti-Loss Hook)
  const getHeadline = () => {
    switch (riskLevel) {
      case 'critical': return "🔴 긴급 경고: 당신의 법적 책임은 예상보다 훨씬 높습니다.";
      case 'high': return "⚠️ 주의! 데이터 누락으로 인한 리스크가 감지되었습니다. 즉시 확인하세요.";
      case 'medium': return "💡 점검 필요: 몇 가지 놓치기 쉬운 부분이 있습니다.";
      default: return "✅ 분석 완료: 기본적인 리스크는 낮으나, 완벽을 추구해야 합니다.";
    }
  };

  // 💰 CTA 버튼 카피 변경 (이득 기반 행동 유도)
  const getCtaText = () => {
    switch (riskLevel) {
      case 'critical': return "🚨 법적 책임 점수 즉시 진단하기 ($99-$149)";
      case 'high': return "✅ 무료 리스크 프로파일링 시작하기";
      case 'medium': return "📘 추가 설명서 다운로드 및 점검받기";
      default: return "📈 내 예상 손실 비용 계산해보기 (무료 진단)";
    }
  };

  return (
    <div 
      style={{ 
        border: `2px solid ${styles.color}`, 
        padding: '30px', 
        borderRadius: '16px', 
        backgroundColor: styles.bg, 
        boxShadow: `0 4px 15px rgba(0,0,0,0.1)` 
      }}
    >
      <h2 style={{ color: styles.text }}>{getHeadline()}</h2>

      <div className="loss-counter-container" style={{ margin: '20px 0', textAlign: 'center' }}>
        {/* Loss Value - 카운트업 로직은 이 컴포넌트를 사용하는 부모 컴포넌트(Hook)에서 처리되어야 합니다. */}
        <span 
          id="riskScore" 
          style={{ fontSize: '3rem', color: styles.color, display: 'block' }}
        >
          ${lossScore.toFixed(2)}
        </span>
        <p style={{ color: styles.text + '80', marginTop: '5px' }}>[시간 손실분] + [법적 책임 리스크]</p>
      </div>

      {/* CTA 버튼 - Funnel 진입 유도 */}
      <button 
        className="cta-primary-btn" 
        style={{ 
          backgroundColor: styles.color, 
          color: 'white', 
          padding: '16px 40px', 
          border: 'none', 
          borderRadius: '12px', 
          cursor: 'pointer',
          fontWeight: '700'
        }}
        onClick={() => alert('CTA 클릭! Funnel 진입을 위한 API 호출 로직 실행 필요.')}
      >
        {getCtaText()}
      </button>
    </div>
  );
};

export default RedAlertCTAWidget;