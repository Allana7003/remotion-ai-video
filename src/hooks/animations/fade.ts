import { interpolate, Easing } from "remotion";

/**
 * 标准淡入动画 (0 → 1)
 */
export function useFadeIn(
  frame: number,
  startFrame: number = 0,
  duration: number = 30
): number {
  return interpolate(frame, [startFrame, startFrame + duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

/**
 * 纯淡出退场动画 (1 → 0)
 */
export function useFadeOutExit(
  frame: number,
  durationInFrames: number,
  exitDurationInFrames: number = 35
): number {
  const exitStart = Math.max(0, durationInFrames - exitDurationInFrames);
  return interpolate(frame, [exitStart, exitStart + exitDurationInFrames], [1, 0], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}
