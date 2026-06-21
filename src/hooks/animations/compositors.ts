import { interpolate, Easing } from "remotion";
import { SceneAnimation } from "../../script/types";
import { useFadeIn, useFadeOutExit } from "./fade";
import { useScaleIn } from "./scale";
import { useBlurIn, useBlurOut } from "./blur";
import { useFlipIn, useFlipOut } from "./flip";
import { useParticleExit } from "./particle";
import { useMaskSlideIn, useMaskSlideOut } from "./maskReveal";

// ============================================================
// 统一动画返回值
// ============================================================
export interface AnimationResult {
  opacity: number;
  transform: string;
  filter: string;
  /** 蒙版滑动动画专用 — clip-path CSS */
  clipPath?: string;
}

// ============================================================
// 常量
// ============================================================
const DEFAULT_ENTRANCE_DURATION = 1.0; // 秒
const DEFAULT_EXIT_DURATION = 1.2;     // 秒

// ============================================================
// 场景级统一动画调度 — 根据 JSON 配置自动选择动画效果
// ============================================================

/**
 * @param frame         场景内相对帧
 * @param durationInFrames 场景总帧数
 * @param animConfig    JSON 中配置的动画对象
 * @param fps           帧率
 */
export function useSceneAnimation(
  frame: number,
  durationInFrames: number,
  animConfig?: SceneAnimation,
  fps: number = 30
): AnimationResult {
  // ----- 入场动画 -----
  const entranceConfig = animConfig?.entrance;
  const entranceType = entranceConfig?.type ?? "fade";
  const entranceDuration = (entranceConfig?.duration ?? DEFAULT_ENTRANCE_DURATION) * fps;

  let entranceOpacity = 1;
  let entranceTransform = "none";
  let entranceFilter = "none";
  let entranceClipPath: string | undefined;

  if (entranceType !== "none") {
    entranceOpacity = useFadeIn(frame, 0, entranceDuration);

    if (entranceType === "zoom") {
      const scale = useScaleIn(frame, 0, entranceDuration);
      entranceTransform = `scale(${scale})`;
    } else if (entranceType === "blurIn") {
      const blur = useBlurIn(frame, 0, entranceDuration);
      entranceFilter = `blur(${blur}px)`;
    } else if (entranceType === "flipIn") {
      const flip = useFlipIn(frame, 0, entranceDuration);
      entranceOpacity = flip.opacity;
      entranceTransform = `perspective(800px) rotateY(${flip.rotateY}deg)`;
    } else if (entranceType === "maskSlideIn") {
      const mask = useMaskSlideIn(frame, 0, entranceDuration);
      entranceOpacity = mask.opacity;
      entranceClipPath = mask.clipPath;
    }
  }

  // ----- 退场动画 -----
  const exitConfig = animConfig?.exit;
  const exitType = exitConfig?.type ?? "fade";
  const exitDuration = (exitConfig?.duration ?? DEFAULT_EXIT_DURATION) * fps;

  let exitOpacity = 1;
  let exitTransform = "none";
  let exitFilter = "none";
  let exitClipPath: string | undefined;

  if (exitType !== "none") {
    if (exitType === "blurOut") {
      const blur = useBlurOut(frame, durationInFrames, exitDuration);
      exitFilter = `blur(${blur}px)`;
    } else if (exitType === "flipOut") {
      const flip = useFlipOut(frame, durationInFrames, exitDuration);
      exitTransform = `perspective(800px) rotateY(${flip.rotateY}deg)`;
    } else if (exitType === "particleBurst") {
      const particle = useParticleExit(frame, durationInFrames, exitDuration);
      exitOpacity = particle.opacity;
      exitTransform = particle.transform;
      exitFilter = particle.filter;
    } else if (exitType === "maskSlideOut") {
      const mask = useMaskSlideOut(frame, durationInFrames, exitDuration);
      exitOpacity = mask.opacity;
      exitClipPath = mask.clipPath;
    } else {
      // fade exit
      exitOpacity = useFadeOutExit(frame, durationInFrames, exitDuration);
    }
  }

  // 判断是否进入退场阶段
  const exitStartFrame = durationInFrames - exitDuration;
  const inExitPhase = frame >= exitStartFrame && exitType !== "none";

  // 退场阶段优先用退场的 transform/filter/clipPath
  let finalTransform = entranceTransform;
  let finalFilter = entranceFilter;
  let finalClipPath = entranceClipPath;
  if (inExitPhase) {
    if (exitTransform !== "none") finalTransform = exitTransform;
    if (exitFilter !== "none") finalFilter = exitFilter;
    if (exitClipPath !== undefined) finalClipPath = exitClipPath;
  }

  return {
    opacity: Math.min(entranceOpacity, exitOpacity),
    transform: finalTransform,
    filter: finalFilter,
    clipPath: finalClipPath,
  };
}

// ============================================================
// Item 级动画 — 供 BulletScene / TimelineScene 等场景复用
// ============================================================

/**
 * Item 入场动画：根据 JSON 配置返回 opacity + transform + filter
 */
export function useItemEntrance(
  frame: number,
  itemStart: number,
  entranceCfg: { type?: string; duration?: number } | undefined,
  fps: number = 30,
  /** 场景级入场配置 — item 未指定时从此继承 */
  sceneEntrance?: { type?: string; duration?: number },
): AnimationResult {
  const entranceType = entranceCfg?.type ?? sceneEntrance?.type ?? "default";
  const durationSec = entranceCfg?.duration ?? sceneEntrance?.duration ?? 0.5;
  const durationFrames = durationSec * fps;

  if (entranceType === "none") {
    return { opacity: 1, transform: "none", filter: "none" };
  }

  // 基础淡入
  const opacity = interpolate(
    frame, [itemStart, itemStart + durationFrames], [0, 1],
    { extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic) }
  );

  if (entranceType === "zoom") {
    const scale = interpolate(
      frame, [itemStart, itemStart + durationFrames], [0.5, 1],
      { extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic) }
    );
    return { opacity, transform: `scale(${scale})`, filter: "none" };
  }

  if (entranceType === "blurIn") {
    const blur = interpolate(
      frame, [itemStart, itemStart + durationFrames], [15, 0],
      { extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic) }
    );
    return { opacity, transform: "none", filter: `blur(${blur}px)` };
  }

  if (entranceType === "flipIn") {
    const rotateY = interpolate(
      frame, [itemStart, itemStart + durationFrames], [90, 0],
      { extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic) }
    );
    const flipOpacity = interpolate(
      frame, [itemStart, itemStart + durationFrames * 0.4], [0, 1],
      { extrapolateLeft: "clamp" }
    );
    return {
      opacity: flipOpacity,
      transform: `perspective(800px) rotateY(${rotateY}deg)`,
      filter: "none",
    };
  }

  if (entranceType === "maskSlideIn") {
    const progress = interpolate(
      frame, [itemStart, itemStart + durationFrames], [0, 1],
      { extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic) }
    );
    const slideOpacity = interpolate(
      frame, [itemStart, itemStart + durationFrames * 0.3], [0, 1],
      { extrapolateLeft: "clamp" }
    );
    return {
      opacity: slideOpacity,
      transform: "none",
      filter: "none",
      clipPath: `polygon(0 0, ${progress * 100}% 0, ${progress * 100}% 100%, 0 100%)`,
    };
  }

  // 默认：原地淡入
  return { opacity, transform: "none", filter: "none" };
}

/**
 * Item 退场动画：根据 JSON 配置返回 opacity + transform + filter
 * @returns null 表示不单独退场（跟随集体退场）
 */
export function useItemExit(
  frame: number,
  exitStart: number,
  exitCfg: { type?: string; duration?: number } | undefined,
  fps: number = 30,
  /** 场景级退场配置 — item 未指定时从此继承 */
  sceneExit?: { type?: string; duration?: number },
): AnimationResult | null {
  const exitType = exitCfg?.type ?? sceneExit?.type;
  if (!exitType || exitType === "none") return null;

  const durationSec = exitCfg?.duration ?? 0.4;
  const durationFrames = durationSec * fps;

  const opacity = interpolate(
    frame, [exitStart, exitStart + durationFrames], [1, 0],
    { extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic) }
  );

  if (exitType === "zoom") {
    const scale = interpolate(
      frame, [exitStart, exitStart + durationFrames], [1, 0.3],
      { extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic) }
    );
    return { opacity, transform: `scale(${scale})`, filter: "none" };
  }

  if (exitType === "blurOut") {
    const blur = interpolate(
      frame, [exitStart, exitStart + durationFrames], [0, 15],
      { extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic) }
    );
    return { opacity, transform: "none", filter: `blur(${blur}px)` };
  }

  if (exitType === "flipOut") {
    const rotateY = interpolate(
      frame, [exitStart, exitStart + durationFrames], [0, 90],
      { extrapolateLeft: "clamp", easing: Easing.out(Easing.cubic) }
    );
    return {
      opacity,
      transform: `perspective(800px) rotateY(${rotateY}deg)`,
      filter: "none",
    };
  }

  if (exitType === "maskSlideOut") {
    const progress = interpolate(
      frame, [exitStart, exitStart + durationFrames], [1, 0],
      { extrapolateLeft: "clamp", easing: Easing.in(Easing.cubic) }
    );
    const revealWidth = progress * 100;
    const slideOpacity = interpolate(
      frame, [exitStart + durationFrames * 0.5, exitStart + durationFrames], [1, 0],
      { extrapolateLeft: "clamp" }
    );
    return {
      opacity: slideOpacity,
      transform: "none",
      filter: "none",
      clipPath: `polygon(0 0, ${revealWidth}% 0, ${revealWidth}% 100%, 0 100%)`,
    };
  }

  if (exitType === "particleBurst") {
    const seed = (exitStart * 7 + 13) % 360;
    const angle = seed;
    const particleProgress = interpolate(
      frame, [exitStart, exitStart + durationFrames], [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }
    );
    const distance = particleProgress * 60;
    const tx = Math.cos((angle * Math.PI) / 180) * distance;
    const ty = Math.sin((angle * Math.PI) / 180) * distance;
    const scale = interpolate(
      frame, [exitStart, exitStart + durationFrames], [1, 0.3],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.back()) }
    );
    const rotate = interpolate(
      frame, [exitStart, exitStart + durationFrames], [0, angle > 180 ? 30 : -30],
      { extrapolateLeft: "clamp" }
    );
    const particleOpacity = interpolate(
      frame, [exitStart, exitStart + durationFrames * 0.6], [1, 0],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    return {
      opacity: particleOpacity,
      transform: `translate(${tx}px, ${ty}px) scale(${scale}) rotate(${rotate}deg)`,
      filter: "none",
    };
  }

  // 默认淡出
  return { opacity, transform: "none", filter: "none" };
}
