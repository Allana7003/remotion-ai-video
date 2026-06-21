import { interpolate, Easing } from "remotion";

/**
 * 蒙版滑动入场动画
 *
 * 效果：从左到右的蒙版揭示，类似舞台幕布拉开
 * 使用 clipPath polygon 实现平滑过渡
 */
export function useMaskSlideIn(
  frame: number,
  startFrame: number = 0,
  duration: number = 30
): { opacity: number; clipPath: string } {
  const progress = interpolate(
    frame,
    [startFrame, startFrame + duration],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }
  );

  return {
    opacity: interpolate(
      frame,
      [startFrame, startFrame + duration * 0.3],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    ),
    // 从左到右揭示 (polygon: top-left, top-right, bottom-right, bottom-left)
    clipPath: `polygon(0 0, ${progress * 100}% 0, ${progress * 100}% 100%, 0 100%)`,
  };
}

/**
 * 蒙版滑动出场动画
 *
 * 效果：从右到左的蒙版关闭，类似舞台幕布合拢
 */
export function useMaskSlideOut(
  frame: number,
  durationInFrames: number,
  duration: number = 36
): { opacity: number; clipPath: string } {
  const exitStart = durationInFrames - duration;

  const progress = interpolate(
    frame,
    [exitStart, exitStart + duration],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) }
  );

  // 从右向左关闭: polygon 的右边缘从左向右移动
  const revealWidth = progress * 100;
  const opacity = interpolate(
    frame,
    [exitStart + duration * 0.5, exitStart + duration],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return {
    opacity,
    clipPath: `polygon(0 0, ${revealWidth}% 0, ${revealWidth}% 100%, 0 100%)`,
  };
}
