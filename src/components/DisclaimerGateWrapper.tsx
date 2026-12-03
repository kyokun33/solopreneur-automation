import React, { useRef } from 'react';
import { useVideoPlaybackMonitor } from '../hooks/useVideoPlaybackMonitor';
import { RedAlertCTAWidget } from './RedAlertCTAWidget';

/**
 * @description 비디오 재생 흐름을 감지하여 법적 책임 고지 게이트를 강제 삽입하는 컴포넌트.
 * 이 컴포넌트는 절대적으로 비동기(Asynchronous)하게 작동하며, 시청자가 다음 행동을 취하도록 유도해야 합니다.
 */
export const DisclaimerGateWrapper: React.FC = () => {
  // 1. 비디오 요소 참조 (가정): 부모 컴포넌트에서 <video> 태그에 연결할 Ref를 사용합니다.
  const videoRef = useRef<HTMLMediaElement>(null);
  
  // 2. 커스텀 훅 실행: 시간 모니터링 및 게이트 활성화 여부 확인
  const [activationTime, isGateActive] = useVideoPlaybackMonitor(videoRef);

  // Gate가 비활성 상태일 때는 아무것도 렌더링하지 않습니다 (투명하게 작동).
  if (!isGateActive) {
    return null;
  }

  // 게이트 활성화 시점: 사용자의 모든 동작을 막고, 경고를 최대화합니다.
  return (
    <div className="absolute inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-sm">
      {/* 🚨 핵심 불안감 유발 레이어: 글리치 효과와 Red Alert를 결합 */}
      <div className="relative w-full max-w-4xl p-8 text-center animate-glitch-overlay">
        
        {/* H1 경고 메시지 (가장 큰 충격) */}
        <h1 
          className="text-5xl sm:text-7xl font-extrabold text-[#CC3333] mb-6 tracking-tighter uppercase drop-shadow-[0_0_20px_rgba(204,51,51,0.8)]"
          style={{ animationDuration: '0.3s', transition: 'all 0.5s' }}
        >
            🚨 ATTENTION: LEGAL LIABILITY WARNING!
        </h1>

        {/* 부가 설명 (불안감 증폭) */}
        <p className="text-xl sm:text-2xl text-[#1D1D1F] mb-10 max-w-md mx-auto font-medium">
          현재 보고 계신 모든 정보는 AI 생성물의 '예상 비용'에 불과하며, <strong className='text-[#CC3333]'>무한 책임(Unlimited Liability)</strong>이 발생할 수 있습니다.
        </p>

        {/* Red Alert CTA 위젯 (유일한 탈출구) */}
        <RedAlertCTAWidget />
      </div>
    </div>
  );
};
// [근거: Designer Spec]의 모든 시각적 요소(빨간색, 글리치 효과, 경고 문구)를 충족하도록 구현했습니다.