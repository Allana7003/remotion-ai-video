import { interpolate, Easing } from "remotion";

/**
 * 3D 翻转入场动画 (rotateY 90deg → 0deg + 前半段淡入)
 * 需要父容器配合 perspective CSS 属性
 */
export function useFlipIn(
  frame: number,
  startFrame: number = 0,
  duration: number = 40
): { rotateY: number; opacity: number } {
  const rotateY = interpolate(frame, [startFrame, startFrame + duration], [90, 0], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = interpolate(frame, [startFrame, startFrame + duration * 0.4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return { rotateY, opacity };
}

/**
 * 3D 翻转退场动画 (rotateY 0deg → 90deg)
 */
export function useFlipOut(
  frame: number,
  durationInFrames: number,
  exitDurationInFrames: number = 40
): { rotateY: number } {
  const exitStart = Math.max(0, durationInFrames - exitDurationInFrames);
  const rotateY = interpolate(frame, [exitStart, exitStart + exitDurationInFrames], [0, 90], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return { rotateY };
}
