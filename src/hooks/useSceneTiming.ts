import { useMemo } from "react";
import { interpolate, Easing } from "remotion";
import { SceneRuntime } from "../script/types";

/**
 * 获取当前场景的信息（基于当前帧）
 */
export function useCurrentScene(
  frame: number,
  scenes: SceneRuntime[]
): {
  scene: SceneRuntime | null;
  sceneIndex: number;
  relativeFrame: number;
  progress: number;
} {
  return useMemo(() => {
    for (let i = scenes.length - 1; i >= 0; i--) {
      const s = scenes[i];
      if (frame >= s.startFrame) {
        const relativeFrame = frame - s.startFrame;
        return {
          scene: s,
          sceneIndex: i,
          relativeFrame,
          progress: s.durationInFrames > 0 ? relativeFrame / s.durationInFrames : 0,
        };
      }
    }
    return { scene: null, sceneIndex: -1, relativeFrame: 0, progress: 0 };
  }, [frame, scenes]);
}

/**
 * 自动退场动画 Hook
 * 在每个场景的最后 exitDurationInFrames 帧自动播放淡出效果
 * @param frame 当前帧（场景内的相对帧）
 * @param durationInFrames 场景总帧数
 * @param exitDurationInFrames 退场持续帧数（默认 35 帧 ≈ 1.17 秒 @30fps）
 * @returns 退场淡出透明度 (1→0)
 */
export function useSceneAutoExit(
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
