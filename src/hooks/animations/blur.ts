import { interpolate, Easing } from "remotion";

/**
 * 模糊入场动画 (20px blur → 0px)，类似相机对焦
 */
export function useBlurIn(
  frame: number,
  startFrame: number = 0,
  duration: number = 30
): number {
  return interpolate(frame, [startFrame, startFrame + duration], [20, 0], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

/**
 * 模糊退场动画 (0px → 20px blur)
 */
export function useBlurOut(
  frame: number,
  durationInFrames: number,
  exitDurationInFrames: number = 35
): number {
  const exitStart = Math.max(0, durationInFrames - exitDurationInFrames);
  return interpolate(frame, [exitStart, exitStart + exitDurationInFrames], [0, 20], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}
