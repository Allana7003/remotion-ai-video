import { interpolate, Easing } from "remotion";

/**
 * 缩放入场动画 (0.5 → 1)
 */
export function useScaleIn(
  frame: number,
  startFrame: number = 0,
  duration: number = 30
): number {
  return interpolate(frame, [startFrame, startFrame + duration], [0.5, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}
