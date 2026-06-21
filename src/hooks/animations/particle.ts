import { interpolate, Easing } from "remotion";

/**
 * 粒子散开出场动画
 *
 * 效果：元素缩小 + 旋转 + 向随机方向偏移 + 淡出，模拟粒子飞散
 * 使用确定性伪随机（基于帧偏移）保证 Remotion 可预测
 */
export function useParticleExit(
  frame: number,
  durationInFrames: number,
  duration: number = 36
): { opacity: number; transform: string; filter: string } {
  const exitStart = durationInFrames - duration;

  // 粒子散射总进度
  const progress = interpolate(
    frame,
    [exitStart, exitStart + duration],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }
  );

  // 透明度：前面 60% 保持可见，后 40% 淡出
  const opacityFade = interpolate(
    frame,
    [exitStart + duration * 0.4, exitStart + duration * 0.85],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }
  );

  // 使用确定性偏移（基于 exitStart 计算），保证每帧一致
  const seed = (exitStart * 7 + 13) % 360;
  const angle = seed;
  // 大距离散开效果 — 结束时飞出画面
  const distance = progress * 300;
  const tx = Math.cos((angle * Math.PI) / 180) * distance;
  const ty = Math.sin((angle * Math.PI) / 180) * distance;
  // 平滑缩小
  const scale = interpolate(
    frame,
    [exitStart, exitStart + duration],
    [1, 0.3],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }
  );
  // 剧烈旋转
  const rotate = interpolate(
    frame,
    [exitStart + duration * 0.2, exitStart + duration * 0.8],
    [0, seed > 180 ? 120 : -120],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  // 逐渐模糊（后期模糊）
  const blur = interpolate(
    frame,
    [exitStart + duration * 0.5, exitStart + duration],
    [0, 15],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return {
    opacity: opacityFade,
    transform: `translate(${tx}px, ${ty}px) scale(${scale}) rotate(${rotate}deg)`,
    filter: `blur(${blur}px)`,
  };
}
