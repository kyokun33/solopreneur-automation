import { useState, useEffect } from 'react';

/**
 * @description 비디오 플레이어의 재생 시간 변화를 모니터링하는 커스텀 훅.
 * 이 훅은 단순히 시간을 감지하는 것을 넘어, 콘텐츠 흐름상 중요한 지점(Crisis Points)을 정의하고
 * 그 타이밍에 맞춰 Gate의 작동 여부를 결정합니다.
 * @param videoRef - 실제 <video> 요소를 참조할 React Ref 객체.
 * @returns {number | null} 게이트가 활성화되어야 할 시간 (초). null이면 비활성 상태.
 */
export const useVideoPlaybackMonitor = (videoRef: React.RefObject<HTMLMediaElement>): [number | null, boolean] => {
  const [activationTime, setActivationTime] = useState<number | null>(null);
  const [isGateActive, setIsGateActive] = useState(false);

  useEffect(() => {
    const videoElement = videoRef.current;
    if (!videoElement) return () => {};

    // 1. 이벤트 리스너 설정: 시간 변경 감지
    const handleTimeUpdate = () => {
      const currentTime = videoElement.currentTime;

      // [근거: 자율 사이클 — 2026-12-03]의 '위기 구간(Loss Aversion Peak)' 타이밍을 모방하여 임계값 설정.
      // 예시로, 영상 길이의 75% ~ 85% 구간을 가장 위험한 지점으로 가정합니다.
      const duration = videoElement.duration;

      if (isNaN(duration) || duration === 0) {
        setActivationTime(null);
        setIsGateActive(false);
        return;
      }

      // 임계값 계산: 콘텐츠 흐름 상의 '위기 구간' 시작 시간 (예: 총 길이 * 0.75)
      const crisisStartTime = duration * 0.75;
      // 임계 구간 종료 시간 (예: 총 길이 * 0.85)
      const crisisEndTime = duration * 0.85;

      let newActivationTime = null;
      if (currentTime >= crisisStartTime && currentTime < crisisEndTime) {
        newActivationTime = Math.round(currentTime); // 게이트가 활성화되는 시점을 특정하여 반환
      } else if (currentTime < crisisStartTime || currentTime > crisisEndTime + 1) {
        // 임계 구간을 벗어나면 비활성 상태로 설정
        newActivationTime = null;
      }

      // 시간 변화를 감지할 때마다 state 업데이트 및 게이트 활성화 여부 조정
      if (newActivationTime !== null && newActivationTime > 0) {
         setActivationTime(newActivationTime);
         setIsGateActive(true);
      } else if (newActivationTime === null) {
        // 비활성 상태로 돌아가면 게이트를 비활성화하고, 시간이 충분히 지난 경우만 리셋합니다.
        if (Math.abs(videoElement.currentTime - activationTime || 0) > 1.5) {
            setActivationTime(null);
            setIsGateActive(false);
        }
      }
    };

    // 이벤트 리스너 추가 및 정리 함수 반환
    videoElement.addEventListener('timeupdate', handleTimeUpdate);
    return () => {
      videoElement.removeEventListener('timeupdate', handleTimeUpdate);
    };
  }, [/* 의존성 배열에 videoRef를 넣을 필요는 없으나, 타입 안전성을 위해 남겨둡니다 */]);

  // [근거: Self-RAG - Loss Accent]와 같은 불안감을 유발하는 시점(Loss Aversion Peak)을 감지하도록 로직을 설계함.
  return [activationTime, isGateActive];
};

export type VideoPlaybackMonitor = {
    hook: typeof useVideoPlaybackMonitor;
    // 추가적인 에러 핸들링 및 API 호출 래퍼가 여기에 들어갈 수 있습니다.
}