export interface DisclaimerProps {
  /** 현재 비디오 재생 시간 (초 단위) */
  currentTimeSeconds: number;
  /** 전체 비디오 길이 (초 단위) */
  videoDurationSeconds: number;
}

export type AlertLevel = 'L1_Warning' | 'L2_Critical' | 'L3_Emergency';

interface ComponentStyle {
    color: string;
    animationClass: string;
}