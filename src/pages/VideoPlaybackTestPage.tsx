import React, { useRef } from 'react';
import { DisclaimerGateWrapper } from '../components/DisclaimerGateWrapper';

// 가상의 스타일 (실제 CSS 파일에 정의되어야 함)
const MockStyle = `
  .video-container { position: relative; width: 100%; max-width: 900px; margin: 50px auto; }
  /* 실제 비디오 플레이어처럼 보이게 하기 위한 가짜 배경 */
  .mock-video-player { background: #333; height: 450px; border-radius: 12px; position: relative; display: flex; align-items: center; justify-content: center; color: white; }
  /* 애니메이션 정의 (실제 CSS 파일에 추가 필요) */
  @keyframes glitch { from { transform: translate(0); opacity: 1; } to { transform: translate(-2px, -2px); opacity: 0; } }
  .animate-glitch-overlay { animation: glitch 0.1s infinite steps(1); }
`;

// TypeScript에서 CSS 모듈을 사용한다고 가정하고 스타일 주입 코드를 추가합니다.
console.log(`--- ${MockStyle} ---`);


const VideoPlaybackTestPage: React.FC = () => {
  const videoRef = useRef<HTMLMediaElement>(null);

  return (
    <>
      {/* 1. 비디오 플레이어 시뮬레이션 */}
      <div className="video-container">
        <div className="mock-video-player" ref={videoRef}>
          <p>🎬 [Mock Video Player Placeholder] - 콘텐츠 재생 중...</p>
          <p className='absolute bottom-4 text-sm'>현재 시간: <span id="current-time">0:00</span></p>
        </div>

        {/* 2. Disclaimer Gate Wrapper (Video 위에 절대 위치로 오버레이) */}
        {/* 이 컴포넌트가 활성화되면, 내부의 RedAlertCTAWidget이 강제로 노출됩니다. */}
        <DisclaimerGateWrapper />
      </div>
    </>
  );
};

export default VideoPlaybackTestPage;